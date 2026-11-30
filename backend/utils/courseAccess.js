const Course = require("../models/Course");

// Admins manage every course; faculty manage only courses linked to their account.
async function canManageCourse(user, courseId) {
  if (user.role === "admin") return true;
  if (user.role !== "faculty") return false;
  return Boolean(await Course.exists({ _id: courseId, instructorUser: user.sub }));
}

function ownedCourseIds(facultyId) {
  return Course.find({ instructorUser: facultyId }).distinct("_id");
}

module.exports = { canManageCourse, ownedCourseIds };
