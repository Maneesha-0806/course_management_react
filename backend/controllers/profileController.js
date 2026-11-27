const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicFields = "name email department role createdAt updatedAt";

async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.sub).select(publicFields);
    if (!user) return res.status(404).json({ message: "Profile not found" });
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.user.sub)) return res.status(401).json({ message: "Invalid user identity" });
    const { name, department, email, password, currentPassword } = req.body || {};

    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({ message: "Invalid name" });
    }
    if (department !== undefined && typeof department !== "string") {
      return res.status(400).json({ message: "Invalid department" });
    }
    if (email !== undefined && (typeof email !== "string" || !EMAIL_RE.test(email.trim()))) {
      return res.status(400).json({ message: "Invalid email" });
    }
    if (password !== undefined &&
        (typeof password !== "string" || password.length < 12 || password.length > 72)) {
      return res.status(400).json({ message: "Password must be between 12 and 72 characters" });
    }

    const user = await User.findById(req.user.sub).select("+password");
    if (!user) return res.status(404).json({ message: "Profile not found" });

    const newEmail = email !== undefined ? email.trim().toLowerCase() : undefined;
    const changesCredentials = password !== undefined || (newEmail !== undefined && newEmail !== user.email);
    if (changesCredentials) {
      if (typeof currentPassword !== "string" || !(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(403).json({ message: "Current password is required and must be correct" });
      }
    }

    if (name !== undefined) user.name = name.trim();
    if (department !== undefined) user.department = department.trim();
    if (newEmail !== undefined) user.email = newEmail;
    if (password !== undefined) user.password = await bcrypt.hash(password, 12);
    await user.save();

    const saved = await User.findById(user._id).select(publicFields);
    res.json({ message: "Profile updated", user: saved });
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, updateProfile };
