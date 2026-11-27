const express = require("express");
const { body } = require("express-validator");
const { authenticateToken } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { handleValidationErrors } = require("../middleware/requestValidation");
const {
  createSubmission,
  getMySubmissions,
  getAllSubmissions,
  gradeSubmission
} = require("../controllers/submissionController");

const router = express.Router();
const submissionValidation = [
  body("courseId").isMongoId().withMessage("A valid course ID is required"),
  body("assignmentTitle").isString().trim().notEmpty().withMessage("Assignment title is required"),
  body("content").isString().trim().notEmpty().withMessage("Submission content is required")
];
const gradingValidation = [
  body("grade").isString().trim().notEmpty().withMessage("Grade is required"),
  body("feedback").isString().trim().notEmpty().withMessage("Feedback is required")
];

router.get("/", authenticateToken, authorizeRoles("admin", "faculty"), getAllSubmissions);
router.get("/my-submissions", authenticateToken, authorizeRoles("student"), getMySubmissions);
router.post(
  "/",
  authenticateToken,
  authorizeRoles("student"),
  submissionValidation,
  handleValidationErrors,
  createSubmission
);
router.patch(
  "/:id/grade",
  authenticateToken,
  authorizeRoles("admin", "faculty"),
  gradingValidation,
  handleValidationErrors,
  gradeSubmission
);

module.exports = router;
