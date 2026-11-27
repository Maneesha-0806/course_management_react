const mongoose = require("mongoose");
const Submission = require("../models/Submission");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Notification = require("../models/Notification");

const submissionView = [
  { path: "student", select: "name email" },
  { path: "course", select: "title category" },
  { path: "gradedBy", select: "name email role" }
];

async function createSubmission(req, res, next) {
  try {
    const { courseId, assignmentTitle, content } = req.body;
    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ message: "Valid course ID is required" });
    }

    const [course, enrollment] = await Promise.all([
      Course.findById(courseId).select("_id"),
      Enrollment.findOne({ student: req.user.sub, course: courseId, status: { $in: ["active", "completed"] } })
    ]);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (!enrollment) return res.status(403).json({ message: "You must be enrolled in this course" });

    const submission = await Submission.create({
      student: req.user.sub,
      course: courseId,
      assignmentTitle,
      content
    });
    await submission.populate(submissionView);
    res.status(201).json({ submission });
  } catch (error) {
    next(error);
  }
}

async function getMySubmissions(req, res, next) {
  try {
    const submissions = await Submission.find({ student: req.user.sub })
      .populate(submissionView)
      .sort({ createdAt: -1 });
    res.json({ submissions });
  } catch (error) {
    next(error);
  }
}

async function getAllSubmissions(req, res, next) {
  try {
    const filter = {};
    if (req.query.courseId) {
      if (!mongoose.isValidObjectId(req.query.courseId)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }
      filter.course = req.query.courseId;
    }
    if (req.user.role === "faculty") {
      const ownedCourses = await Course.find({ instructorUser: req.user.sub }).select("_id");
      filter.course = filter.course
        ? ownedCourses.some((course) => String(course._id) === String(filter.course)) ? filter.course : null
        : { $in: ownedCourses.map((course) => course._id) };
      if (filter.course === null) return res.json({ submissions: [] });
    }
    const submissions = await Submission.find(filter)
      .populate(submissionView)
      .sort({ createdAt: -1 });
    res.json({ submissions });
  } catch (error) {
    next(error);
  }
}

async function gradeSubmission(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid submission ID" });
    }
    const existingSubmission = await Submission.findById(req.params.id).select("student course assignmentTitle");
    if (!existingSubmission) return res.status(404).json({ message: "Submission not found" });
    if (req.user.role === "faculty") {
      const ownedCourse = await Course.exists({
        _id: existingSubmission.course,
        instructorUser: req.user.sub
      });
      if (!ownedCourse) return res.status(403).json({ message: "You can only grade submissions for your courses" });
    }
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      {
        grade: req.body.grade.trim(),
        feedback: req.body.feedback.trim(),
        status: "Graded",
        gradedAt: new Date(),
        gradedBy: req.user.sub
      },
      { new: true, runValidators: true }
    ).populate(submissionView);
    if (!submission) return res.status(404).json({ message: "Submission not found" });

    await Notification.create({
      user: submission.student._id,
      message: `Your assignment "${submission.assignmentTitle}" has been graded.`,
      type: "assignment"
    });
    res.json({ submission });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createSubmission,
  getMySubmissions,
  getAllSubmissions,
  gradeSubmission
};
