const express = require("express");
const { authenticateToken } = require("../middleware/authMiddleware");
const { listNotifications, markNotificationRead } = require("../controllers/notificationController");

const router = express.Router();
router.use(authenticateToken);
router.get("/", listNotifications);
router.patch("/:id/read", markNotificationRead);
module.exports = router;
