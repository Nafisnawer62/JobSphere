const express = require('express');
const {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  getNotificationStats,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All notification routes require authentication
router.use(protect);

// Stats route (must come before /:id)
router.get('/stats', getNotificationStats);

// Mark all as read route (must come before /:id)
router.patch('/mark-all-read', markAllNotificationsAsRead);

// Get user's notifications
router.get('/', getUserNotifications);

// Mark specific notification as read
router.patch('/:id/read', markNotificationAsRead);

// Delete notification
router.delete('/:id', deleteNotification);

module.exports = router;
