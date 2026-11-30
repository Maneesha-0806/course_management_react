const mongoose = require("mongoose");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const { canManageCourse, ownedCourseIds } = require("../utils/courseAccess");

const ACTIVE_STATUSES = ["active", "completed"];

// Activity 2: Enroll in a course
async function enrollCourse(req, res, next) {
  try {
    // Student identity comes from verified JWT
    const studentId = req.user.sub;
    const { courseId } = req.body;

    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(401).json({
        message: "Invalid student identity"
      });
    }

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({
        message: "Valid course ID is required"
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    const existingEnrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId
    });

    if (existingEnrollment) {
      if (existingEnrollment.status === "withdrawn") {
        existingEnrollment.status = "active";
        existingEnrollment.enrolledAt = new Date();
        await existingEnrollment.save();
        return res.status(200).json({
          message: "Course enrollment restored",
          enrollment: existingEnrollment
        });
      }
      return res.status(409).json({
        message: "Already enrolled in this course"
      });
    }

    const enrollment = await Enrollment.create({
      student: studentId,
      course: courseId
    });

    return res.status(201).json({
      message: "Course enrollment successful",
      enrollment
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Already enrolled in this course"
      });
    }
    next(error);
  }
}

// Activity 4: View a student's enrolled courses
async function getMyCourses(req, res, next) {
  try {
    const studentId = req.user.sub;

    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(401).json({
        message: "Invalid student identity"
      });
    }

    const enrollments = await Enrollment.find({
      student: studentId,
      status: { $in: ACTIVE_STATUSES }
    })
      .populate("course")
      .sort({ enrolledAt: -1 });

    return res.status(200).json({
      message: "Enrolled courses fetched successfully",
      totalEnrollments: enrollments.length,
      enrollments
    });
  } catch (error) {
    next(error);
  }
}

async function getAllEnrollments(req, res, next) {
  try {
    const filter = { status: { $in: ACTIVE_STATUSES } };
    if (req.query.courseId) {
      if (!mongoose.isValidObjectId(req.query.courseId)) {
        return res.status(400).json({ message: "Invalid course ID" });
      }
      if (!(await canManageCourse(req.user, req.query.courseId))) {
        return res.status(403).json({ message: "You can only view enrollments for your own courses" });
      }
      filter.course = req.query.courseId;
    } else if (req.user.role === "faculty") {
      filter.course = { $in: await ownedCourseIds(req.user.sub) };
    }

    const enrollments = await Enrollment.find(filter)
      .populate("student", "name email")
      .populate("course", "title category")
      .sort({ enrolledAt: -1 });

    return res.status(200).json({
      message: "Enrollments fetched successfully",
      totalEnrollments: enrollments.length,
      enrollments
    });
  } catch (error) {
    next(error);
  }
}

async function removeEnrollment(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.enrollmentId)) {
      return res.status(400).json({ message: "Invalid enrollment ID" });
    }

    const enrollment = await Enrollment.findById(req.params.enrollmentId);
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }
    if (!(await canManageCourse(req.user, enrollment.course))) {
      return res.status(403).json({ message: "You can only manage enrollments in your own courses" });
    }
    enrollment.status = "withdrawn";
    await enrollment.save();

    return res.status(200).json({
      message: "Enrollment removed successfully"
    });
  } catch (error) {
    next(error);
  }
}

// Activity 7: Unenroll from a course
async function unenrollCourse(req, res, next) {
  try {
    const studentId = req.user.sub;
    const { courseId } = req.params;

    if (
      !mongoose.isValidObjectId(studentId) ||
      !mongoose.isValidObjectId(courseId)
    ) {
      return res.status(400).json({
        message: "Invalid student or course ID"
      });
    }

    const enrollment = await Enrollment.findOneAndUpdate(
      {
      student: studentId,
      course: courseId
      },
      { status: "withdrawn" },
      { new: true }
    );

    if (!enrollment) {
      return res.status(404).json({
        message: "You are not enrolled in this course"
      });
    }

    return res.status(200).json({
      message: "Successfully unenrolled from course",
      enrollment
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  enrollCourse,
  getMyCourses,
  getAllEnrollments,
  removeEnrollment,
  unenrollCourse
};