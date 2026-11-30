const Course = require("../models/Course");
const User = require("../models/User");
const mongoose = require("mongoose");

const httpError = (status, message) => Object.assign(new Error(message), { status });

// Only whitelisted fields are accepted from the client (no mass assignment).
function pickCourseFields(body) {
  const fields = {};
  for (const key of ["title", "description", "instructor", "category", "status"]) {
    if (typeof body[key] === "string") fields[key] = body[key].trim();
  }
  return fields;
}

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, "Invalid course ID");
}

// Admin only: decide which faculty account (if any) owns the course.
async function resolveInstructorForAdmin(body) {
  if (body.instructorUser) {
    if (!mongoose.isValidObjectId(body.instructorUser)) throw httpError(400, "Invalid instructor user ID");
    const faculty = await User.findOne({ _id: body.instructorUser, role: "faculty" }).select("_id");
    if (!faculty) throw httpError(400, "Instructor user must be a faculty member");
    return faculty;
  }
  const matches = await User.find({ name: body.instructor, role: "faculty" }).select("_id");
  return matches.length === 1 ? matches[0] : null;
}

const getCourses = async (req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 }).lean();
  res.status(200).json({ data: courses });
};

const getCourseById = async (req, res) => {
  assertValidId(req.params.id);
  const course = await Course.findById(req.params.id).lean();
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.status(200).json({ data: course });
};

const createCourse = async (req, res) => {
  const fields = pickCourseFields(req.body);
  if (req.user.role === "faculty") {
    const faculty = await User.findOne({ _id: req.user.sub, role: "faculty" }).select("_id name");
    if (!faculty) throw httpError(403, "Faculty account not found");
    fields.instructor = faculty.name;
    fields.instructorUser = faculty._id;
  } else {
    const owner = await resolveInstructorForAdmin(req.body);
    fields.instructorUser = owner?._id || null;
  }
  const course = await Course.create(fields);
  res.status(201).json({ data: course });
};

const updateCourse = async (req, res) => {
  assertValidId(req.params.id);
  const existing = await Course.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "Course not found" });

  const fields = pickCourseFields(req.body);
  if (req.user.role === "faculty") {
    // Faculty may only change courses they own; ownership is never reassigned here.
    if (!existing.instructorUser || String(existing.instructorUser) !== String(req.user.sub)) {
      throw httpError(403, "You can only modify your own courses");
    }
    delete fields.instructor;
  } else {
    const owner = await resolveInstructorForAdmin(req.body);
    if (owner) fields.instructorUser = owner._id;
    else if (fields.instructor && fields.instructor !== existing.instructor) fields.instructorUser = null;
  }

  existing.set(fields);
  await existing.save();
  res.status(200).json({ data: existing });
};

const deleteCourse = async (req, res) => {
  assertValidId(req.params.id);
  const existing = await Course.findById(req.params.id).select("instructorUser");
  if (!existing) return res.status(404).json({ message: "Course not found" });
  if (req.user.role === "faculty" &&
      (!existing.instructorUser || String(existing.instructorUser) !== String(req.user.sub))) {
    throw httpError(403, "You can only delete your own courses");
  }
  await existing.deleteOne();
  res.status(200).json({ message: "Course deleted successfully" });
};

module.exports = { getCourses, getCourseById, createCourse, updateCourse, deleteCourse };
