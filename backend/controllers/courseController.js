const Course = require("../models/Course");

const getCourses = async (req, res) => {
  const courses = await Course.find();
  res.status(200).json({ data: courses });
};

const getCourseById = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.status(200).json({ data: course });
};

const createCourse = async (req, res) => {
  const course = await Course.create(req.body);
  res.status(201).json({ data: course });
};

const updateCourse = async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.status(200).json({ data: course });
};

const deleteCourse = async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.status(200).json({ message: "Course deleted successfully" });
};

module.exports = { getCourses, getCourseById, createCourse, updateCourse, deleteCourse };