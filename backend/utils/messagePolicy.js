const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");

const ACTIVE = ["active", "completed"];

const studentCourseIds = (studentId) =>
  Enrollment.find({ student: studentId, status: { $in: ACTIVE } }).distinct("course");

const facultyCourseIds = (facultyId) => Course.find({ instructorUser: facultyId }).distinct("_id");

// Who may message whom (a and b are { id, role }):
//  - nobody messages themselves
//  - administrators may message and be messaged by anyone
//  - faculty may message other faculty
//  - a student and a faculty member may message when the student is enrolled in the faculty member's course
//  - two students may message when they share an active or completed course enrollment
async function canMessage(a, b) {
  if (String(a.id) === String(b.id)) return false;
  if (a.role === "admin" || b.role === "admin") return true;
  if (a.role === "faculty" && b.role === "faculty") return true;

  if (a.role === "student" && b.role === "student") {
    const mine = await studentCourseIds(a.id);
    if (!mine.length) return false;
    return Boolean(await Enrollment.exists({ student: b.id, course: { $in: mine }, status: { $in: ACTIVE } }));
  }

  const student = a.role === "student" ? a : b;
  const faculty = a.role === "faculty" ? a : b;
  if (student.role !== "student" || faculty.role !== "faculty") return false;
  const courses = await studentCourseIds(student.id);
  if (!courses.length) return false;
  return Boolean(await Course.exists({ instructorUser: faculty.id, _id: { $in: courses } }));
}

// The same rules as canMessage, expressed as a list for the chat contact picker.
async function listContacts({ id, role }) {
  let filter;
  if (role === "admin") {
    filter = {};
  } else if (role === "faculty") {
    const owned = await facultyCourseIds(id);
    const students = owned.length
      ? await Enrollment.find({ course: { $in: owned }, status: { $in: ACTIVE } }).distinct("student")
      : [];
    filter = { $or: [{ _id: { $in: students } }, { role: { $in: ["faculty", "admin"] } }] };
  } else {
    const courses = await studentCourseIds(id);
    const classmates = courses.length
      ? await Enrollment.find({ course: { $in: courses }, status: { $in: ACTIVE }, student: { $ne: id } }).distinct("student")
      : [];
    const instructors = courses.length
      ? await Course.find({ _id: { $in: courses }, instructorUser: { $ne: null } }).distinct("instructorUser")
      : [];
    filter = { $or: [{ _id: { $in: [...classmates, ...instructors] } }, { role: "admin" }] };
  }

  const users = await User.find({ $and: [filter, { _id: { $ne: id } }] })
    .select("name role")
    .sort({ name: 1 })
    .limit(500)
    .lean();
  return users.map((user) => ({ id: String(user._id), name: user.name, role: user.role }));
}

module.exports = { canMessage, listContacts };
