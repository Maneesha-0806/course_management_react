require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const User = require("../models/User");
const Course = require("../models/Course");
const Submission = require("../models/Submission");

async function importLegacySubmissions() {
  const filePath = path.resolve(__dirname, "../../mock-api/db.json");
  const database = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const imported = [];
  const skipped = [];

  await mongoose.connect(process.env.MONGO_URI);
  for (const legacy of database.submissions || []) {
    const student = await User.findOne({
      $or: [
        { name: legacy.student },
        { email: legacy.student }
      ],
      role: "student"
    }).select("_id");
    const course = await Course.findOne({
      $or: [
        { title: legacy.course },
        { courseName: legacy.course }
      ]
    }).select("_id");

    if (!student || !course) {
      skipped.push({
        legacyId: legacy.id,
        student: legacy.student,
        course: legacy.course,
        reason: !student && !course ? "student and course not found" : !student ? "student not found" : "course not found"
      });
      continue;
    }

    const exists = await Submission.findOne({
      student: student._id,
      course: course._id,
      assignmentTitle: legacy.assignmentTitle,
      content: legacy.content
    });
    if (!exists) {
      await Submission.create({
        student: student._id,
        course: course._id,
        assignmentTitle: legacy.assignmentTitle,
        content: legacy.content,
        status: legacy.status === "Graded" ? "Graded" : "Pending",
        grade: legacy.grade || "",
        feedback: legacy.feedback || "",
        createdAt: legacy.date ? new Date(legacy.date) : undefined
      });
      imported.push(legacy.id);
    }
  }

  console.log(JSON.stringify({ imported, skipped }, null, 2));
  await mongoose.disconnect();
}

importLegacySubmissions().catch(async (error) => {
  console.error("Legacy submission import failed:", error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
