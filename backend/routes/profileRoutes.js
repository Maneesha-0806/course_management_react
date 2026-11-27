const express = require("express");
const { authenticateToken } = require("../middleware/authMiddleware");
const { getProfile, updateProfile } = require("../controllers/profileController");

const router = express.Router();
router.use(authenticateToken);
router.route("/").get(getProfile).put(updateProfile);
module.exports = router;
