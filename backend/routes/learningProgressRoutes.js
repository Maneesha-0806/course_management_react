const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const {
  updateProgress,
  getMyProgress,
  getCourseProgress
} = require("../controllers/learningProgressController");

router.get(
  "/",
  authenticateToken,
  authorizeRoles("admin", "faculty"),
  getCourseProgress
);

// View student learning progress (student only)
router.get(
  "/my-progress",
  authenticateToken,
  authorizeRoles("student"),
  getMyProgress
);

// Update or create student learning progress (student only)
router.put(
  "/",
  authenticateToken,
  authorizeRoles("student"),
  updateProgress
);

module.exports = router;