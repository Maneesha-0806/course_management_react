const express = require("express");
const router = express.Router();
const courseController = require("../controllers/courseController");
const { authenticateToken } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const validateCourse = require("../middleware/courseValidation");

router.get("/", courseController.getCourses);
router.get("/:id", courseController.getCourseById);

// Admin and Faculty can modify courses
router.post("/", authenticateToken, authorizeRoles("admin", "faculty"), validateCourse, courseController.createCourse);
router.put("/:id", authenticateToken, authorizeRoles("admin", "faculty"), validateCourse, courseController.updateCourse);
router.delete("/:id", authenticateToken, authorizeRoles("admin", "faculty"), courseController.deleteCourse);

module.exports = router;