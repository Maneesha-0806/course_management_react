const mongoose = require("mongoose");
const LearningProgress = require("../models/LearningProgress");
const Enrollment = require("../models/Enrollment");
const { canManageCourse } = require("../utils/courseAccess");

const ACTIVE_STATUSES = ["active", "completed"];

// Create or update student learning progress
async function updateProgress(req, res, next) {
  try {
    const studentId = req.user.sub;
    const { courseId, completedLessons, totalLessons } = req.body;

    if (
      !mongoose.isValidObjectId(studentId) ||
      !mongoose.isValidObjectId(courseId)
    ) {
      return res.status(400).json({
        message: "Invalid student or course ID"
      });
    }

    if (
      !Number.isInteger(completedLessons) ||
      !Number.isInteger(totalLessons) ||
      totalLessons < 1 ||
      completedLessons < 0 ||
      completedLessons > totalLessons
    ) {
      return res.status(400).json({
        message: "Invalid lesson progress values"
      });
    }

    // Confirm the student is actively enrolled
    const enrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
      status: { $in: ACTIVE_STATUSES }
    });

    if (!enrollment) {
      return res.status(403).json({
        message: "You must be enrolled in this course"
      });
    }

    let progress = await LearningProgress.findOne({
      student: studentId,
      course: courseId
    });

    if (!progress) {
      progress = new LearningProgress({
        student: studentId,
        course: courseId,
        completedLessons,
        totalLessons
      });
    } else {
      progress.completedLessons = completedLessons;
      progress.totalLessons = totalLessons;
    }

    progress.lastAccessedAt = new Date();
    await progress.save();

    // Activity 7: Automatically update enrollment status to completed if 100%
    const nextStatus = progress.progressPercentage === 100 ? "completed" : "active";
    if (enrollment.status !== nextStatus) {
      enrollment.status = nextStatus;
      await enrollment.save();
    }

    return res.status(200).json({
      message: "Learning progress updated successfully",
      progress
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Progress record already exists. Please retry."
      });
    }
    next(error);
  }
}

// View student learning progress
async function getMyProgress(req, res, next) {
  try {
    const studentId = req.user.sub;
    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(401).json({
        message: "Invalid student identity"
      });
    }

    const enrollments = await Enrollment.find({
      student: studentId,
      status: { $in: ["active", "completed"] }
    }).select("course");

    const courseIds = enrollments.map(
      (enrollment) => enrollment.course
    );

    const progressRecords = await LearningProgress.find({
      student: studentId,
      course: { $in: courseIds }
    })
      .populate("course", "title")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      message: "Learning progress fetched successfully",
      totalCourses: progressRecords.length,
      progress: progressRecords
    });
  } catch (error) {
    next(error);
  }
}

async function getCourseProgress(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.query.courseId)) {
      return res.status(400).json({ message: "Invalid course ID" });
    }

    if (!(await canManageCourse(req.user, req.query.courseId))) {
      return res.status(403).json({ message: "You can only view progress for your own courses" });
    }

    const enrolledStudents = await Enrollment.find({
      course: req.query.courseId,
      status: { $in: ACTIVE_STATUSES }
    }).distinct("student");

    const progress = await LearningProgress.find({
      course: req.query.courseId,
      student: { $in: enrolledStudents }
    })
      .populate("student", "name email")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      message: "Course progress fetched successfully",
      progress
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  updateProgress,
  getMyProgress,
  getCourseProgress
};