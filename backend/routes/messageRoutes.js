const express = require("express");
const { authenticateToken } = require("../middleware/authMiddleware");
const { listConversation } = require("../controllers/messageController");

const router = express.Router();
router.use(authenticateToken);
router.get("/:userId", listConversation);
module.exports = router;
