const express = require("express");
const { authenticateToken } = require("../middleware/authMiddleware");
const { getContacts, listConversation } = require("../controllers/messageController");

const router = express.Router();
router.use(authenticateToken);
// Must be registered before "/:userId" or "contacts" would be treated as a user ID.
router.get("/contacts", getContacts);
router.get("/:userId", listConversation);
module.exports = router;
