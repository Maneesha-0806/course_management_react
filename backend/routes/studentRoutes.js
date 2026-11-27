const express = require("express");
const { authenticateToken } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { listStudents, getStudent, createStudent, updateStudent, deleteStudent } = require("../controllers/studentController");
const { body } = require("express-validator");
const { handleValidationErrors } = require("../middleware/requestValidation");

const router = express.Router();
router.use(authenticateToken, authorizeRoles("admin"));
const studentUpdateValidation = [
  body("name").optional().isString().trim().notEmpty().withMessage("Name is required"),
  body("email").optional().isEmail().withMessage("A valid email is required"),
  body("password").optional().isLength({ min: 12, max: 72 }).withMessage("Password must be between 12 and 72 characters")
];
const studentCreateValidation = [
  body("name").isString().trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").isLength({ min: 12, max: 72 }).withMessage("Password must be between 12 and 72 characters"),
  body("department").isString().trim().notEmpty().withMessage("Department is required")
];
router.route("/").get(listStudents).post(studentCreateValidation, handleValidationErrors, createStudent);
router.route("/:id").get(getStudent).put(studentUpdateValidation, handleValidationErrors, updateStudent).delete(deleteStudent);
module.exports = router;
