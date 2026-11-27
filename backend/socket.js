const jwt = require("jsonwebtoken");
const Message = require("./models/Message");
const Notification = require("./models/Notification");

function configureSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token || !process.env.JWT_SECRET) return next(new Error("Authentication required"));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = String(socket.user.sub);
    socket.join(`user:${userId}`);

    socket.on("message:send", async (payload, callback) => {
      try {
        const recipient = String(payload?.recipient || "");
        const content = typeof payload?.content === "string" ? payload.content.trim() : "";
        if (!recipient || !content || content.length > 2000) throw new Error("A valid recipient and message are required");
        const message = await Message.create({ sender: userId, recipient, content });
        const notification = await Notification.create({
          user: recipient,
          message: `New message from ${socket.user.email}`,
          type: "message"
        });
        io.to(`user:${recipient}`).emit("message:received", message);
        io.to(`user:${recipient}`).emit("notification:received", notification);
        if (callback) callback({ success: true, message });
      } catch (error) {
        if (callback) callback({ success: false, message: error.message });
      }
    });
  });
}

module.exports = { configureSocket };
