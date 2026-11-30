const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Enrollment = require("../models/Enrollment");
const LearningProgress = require("../models/LearningProgress");
const Submission = require("../models/Submission");
const Message = require("../models/Message");
const Notification = require("../models/Notification");

const publicFields = "name email department role createdAt updatedAt";

async function listStudents(req, res, next) {
  try {
    const students = await User.find({ role: "student" }).select(publicFields).sort({ createdAt: -1 });
    res.json({ students });
  } catch (error) {
    next(error);
  }
}

async function getStudent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID" });
    const student = await User.findOne({ _id: req.params.id, role: "student" }).select(publicFields);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ student });
  } catch (error) {
    next(error);
  }
}

async function createStudent(req, res, next) {
  try {
    const { name, email, password, department } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) return res.status(409).json({ message: "Email already registered" });
    const student = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      department: department.trim(),
      role: "student"
    });
    res.status(201).json({ student: await User.findById(student._id).select(publicFields) });
  } catch (error) {
    next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID" });
    const updates = {};
    for (const field of ["name", "email", "department"]) {
      if (typeof req.body[field] === "string") {
        const value = req.body[field].trim();
        updates[field] = field === "email" ? value.toLowerCase() : value;
      }
    }
    if (req.body.password) updates.password = await bcrypt.hash(req.body.password, 12);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields supplied" });
    }

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: "student" },
      updates,
      { new: true, runValidators: true }
    ).select(publicFields);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ student });
  } catch (error) {
    next(error);
  }
}

async function deleteStudent(req, res, next) {
  let session;
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID" });

    session = await mongoose.startSession();
    let deleted = false;
    await session.withTransaction(async () => {
      const student = await User.findOne({
        _id: req.params.id,
        role: "student"
      }).session(session);
      if (!student) return;

      await Enrollment.deleteMany({ student: student._id }, { session });
      await LearningProgress.deleteMany({ student: student._id }, { session });
      await Submission.deleteMany({ student: student._id }, { session });
      await Message.deleteMany({
        $or: [{ sender: student._id }, { recipient: student._id }]
      }, { session });
      await Notification.deleteMany({ user: student._id }, { session });
      await User.deleteOne({ _id: student._id, role: "student" }, { session });
      deleted = true;
    });

    if (!deleted) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student and associated records deleted successfully" });
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

module.exports = { listStudents, getStudent, createStudent, updateStudent, deleteStudent };
