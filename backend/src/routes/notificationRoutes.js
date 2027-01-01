
const express = require("express");

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

// Get the logged-in user's notifications.
router.get("/", authenticate, getNotifications);

// Mark all notifications as read.
router.patch("/read-all", authenticate, markAllAsRead);

// Mark one notification as read.
router.patch("/:id/read", authenticate, markAsRead);

module.exports = router;
