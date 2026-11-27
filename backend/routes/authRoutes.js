const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { validateRegistration, validateLogin } = require("../middleware/authValidation");
const { loginLimiter } = require("../middleware/rateLimiters");
const { body } = require("express-validator");
const { handleValidationErrors } = require("../middleware/requestValidation");

router.post("/register", validateRegistration, [
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").isLength({ min: 12, max: 72 }).withMessage("Password must be between 12 and 72 characters")
], handleValidationErrors, authController.register);
router.post("/login", loginLimiter, validateLogin, handleValidationErrors, authController.login);

module.exports = router;