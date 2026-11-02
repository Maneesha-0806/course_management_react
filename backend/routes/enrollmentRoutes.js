const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  enrollCourse,
  getMyCourses,
  getAllEnrollments,
  removeEnrollment,
  unenrollCourse
} = require("../controllers/enrollmentController");

// Faculty and administrators can inspect all enrollments.
router.get(
  "/",
  authenticateToken,
  authorizeRoles("admin", "faculty"),
  getAllEnrollments
);

// View enrolled courses (student only)
router.get(
  "/my-courses",
  authenticateToken,
  authorizeRoles("student"),
  getMyCourses
);

// Enroll in a course (student only)
router.post(
  "/",
  authenticateToken,
  authorizeRoles("student"),
  enrollCourse
);

// Faculty and administrators can remove a roster enrollment.
router.delete(
  "/admin/:enrollmentId",
  authenticateToken,
  authorizeRoles("admin", "faculty"),
  removeEnrollment
);

// Unenroll from a course (student only)
router.delete(
  "/:courseId",
  authenticateToken,
  authorizeRoles("student"),
  unenrollCourse
);

module.exports = router;