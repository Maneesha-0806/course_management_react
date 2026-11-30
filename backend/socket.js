const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Message = require("./models/Message");
const Notification = require("./models/Notification");
const User = require("./models/User");
const { canMessage } = require("./utils/messagePolicy");

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_MESSAGES = 10;
// Keyed by user ID, so it is shared across a user's tabs on one backend instance
// (it is still process-local, not shared across multiple instances).
const sentTimestamps = new Map();

function isRateLimited(userId) {
  const now = Date.now();
  const recent = (sentTimestamps.get(userId) || []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length) sentTimestamps.set(userId, recent);
  else sentTimestamps.delete(userId);
  return recent.length >= RATE_MAX_MESSAGES;
}

function recordSend(userId) {
  const list = sentTimestamps.get(userId) || [];
  list.push(Date.now());
  sentTimestamps.set(userId, list);
}

function configureSocket(io) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token || !process.env.JWT_SECRET) return next(new Error("Authentication required"));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
      if (!mongoose.isValidObjectId(decoded.sub)) {
        return next(new Error("Invalid authentication token"));
      }

      const user = await User.findById(decoded.sub).select("_id name email role");
      if (!user) return next(new Error("User no longer exists"));

      socket.user = {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role
      };
      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user.id;
    socket.join(`user:${userId}`);

    socket.on("message:send", async (payload, callback) => {
      try {
        const recipient = typeof payload?.recipient === "string" ? payload.recipient.trim() : "";
        const content = typeof payload?.content === "string" ? payload.content.trim() : "";
        if (!mongoose.isValidObjectId(recipient) || !content || content.length > 2000) {
          throw new Error("A valid recipient and message are required");
        }
        if (isRateLimited(userId)) {
          throw new Error("Too many messages. Try again in a minute.");
        }

        // Reload both accounts so role changes and deletions take effect immediately.
        const sender = await User.findById(userId).select("_id name role");
        if (!sender) {
          socket.disconnect(true);
          throw new Error("User no longer exists");
        }
        const recipientUser = await User.findById(recipient).select("_id role");
        if (!recipientUser) throw new Error("Recipient not found");

        const allowed = await canMessage(
          { id: String(sender._id), role: sender.role },
          { id: String(recipientUser._id), role: recipientUser.role }
        );
        if (!allowed) throw new Error("You are not allowed to message this user");
        recordSend(userId);

        const message = await Message.create({ sender: userId, recipient, content });
        const notification = await Notification.create({
          user: recipient,
          message: `New message from ${sender.name}`,
          type: "message"
        });
        io.to(`user:${recipient}`).emit("message:received", message);
        io.to(`user:${recipient}`).emit("notification:received", notification);
        if (typeof callback === "function") callback({ success: true, message });
      } catch (error) {
        if (typeof callback === "function") callback({ success: false, message: error.message });
      }
    });
  });
}

module.exports = { configureSocket };
