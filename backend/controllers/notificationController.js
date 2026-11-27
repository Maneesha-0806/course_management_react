const mongoose = require("mongoose");
const Notification = require("../models/Notification");

async function listNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ user: req.user.sub }).sort({ createdAt: -1 }).limit(100);
    res.json({ notifications });
  } catch (error) {
    next(error);
  }
}

async function markNotificationRead(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid notification ID" });
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.sub },
      { readAt: new Date() },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    res.json({ notification });
  } catch (error) {
    next(error);
  }
}

module.exports = { listNotifications, markNotificationRead };
