require("dotenv").config();
const mongoose = require("mongoose");
const Course = require("../models/Course");
const User = require("../models/User");

async function linkCourseInstructors() {
  await mongoose.connect(process.env.MONGO_URI);
  const courses = await Course.find({ instructorUser: null }).select("_id instructor");
  const linked = [];
  const skipped = [];

  for (const course of courses) {
    const matches = await User.find({ name: course.instructor, role: "faculty" }).select("_id name");
    if (matches.length === 1) {
      await Course.updateOne({ _id: course._id }, { instructorUser: matches[0]._id });
      linked.push({ courseId: course._id, instructor: course.instructor, userId: matches[0]._id });
    } else {
      skipped.push({
        courseId: course._id,
        instructor: course.instructor,
        reason: matches.length === 0 ? "faculty not found" : "multiple faculty users matched"
      });
    }
  }

  console.log(JSON.stringify({ linked, skipped }, null, 2));
  await mongoose.disconnect();
}

linkCourseInstructors().catch(async (error) => {
  console.error("Course instructor linking failed:", error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
