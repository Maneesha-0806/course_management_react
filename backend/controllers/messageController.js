const mongoose = require("mongoose");
const Message = require("../models/Message");
const User = require("../models/User");

async function listConversation(req, res, next) {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) return res.status(400).json({ message: "Invalid user ID" });
    const otherUser = await User.findById(userId).select("_id");
    if (!otherUser) return res.status(404).json({ message: "User not found" });
    const messages = await Message.find({
      $or: [
        { sender: req.user.sub, recipient: userId },
        { sender: userId, recipient: req.user.sub }
      ]
    }).sort({ createdAt: 1 }).limit(200);
    res.json({ messages });
  } catch (error) {
    next(error);
  }
}

module.exports = { listConversation };
