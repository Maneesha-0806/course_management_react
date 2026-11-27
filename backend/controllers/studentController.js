const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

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
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: "Email already registered" });
    const student = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
      department,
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
      if (typeof req.body[field] === "string") updates[field] = req.body[field];
    }
    if (req.body.password) updates.password = await bcrypt.hash(req.body.password, 12);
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
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID" });
    const student = await User.findOneAndDelete({ _id: req.params.id, role: "student" });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    next(error);
  }
}

module.exports = { listStudents, getStudent, createStudent, updateStudent, deleteStudent };
