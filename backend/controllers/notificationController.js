const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Create a notification for specific user(s)
// @access  Internal (used by other controllers)
const createNotification = async (userIds, message, type = 'general', relatedJob = null, data = null) => {
  try {
    if (!Array.isArray(userIds)) {
      userIds = [userIds];
    }

    const notifications = userIds.map(userId => ({
      user: userId,
      message,
      type,
      relatedJob,
      data
    }));

    await Notification.insertMany(notifications);
    console.log(`Created ${notifications.length} notifications`);
    return true;
  } catch (error) {
    console.error('Error creating notification:', error);
    return false;
  }
};

// @desc    Create notification for all normal users
// @access  Internal (used by other controllers)
const createNotificationForAllNormalUsers = async (message, type = 'general', relatedJob = null, data = null) => {
  try {
    // Get all normal users
    const normalUsers = await User.find({ userType: 'normal' }).select('_id');
    const userIds = normalUsers.map(user => user._id);
    
    if (userIds.length === 0) {
      console.log('No normal users found to notify');
      return true;
    }

    return await createNotification(userIds, message, type, relatedJob, data);
  } catch (error) {
    console.error('Error creating notifications for all normal users:', error);
    return false;
  }
};

// @desc    Get user's notifications
// @route   GET /api/notifications
// @access  Private
const getUserNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly = false } = req.query;

    let query = { user: req.user._id };
    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    const skip = (page - 1) * limit;
    const total = await Notification.countDocuments(query);

    const notifications = await Notification.find(query)
      .populate('relatedJob', 'title company location')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get unread count
    const unreadCount = await Notification.countDocuments({ 
      user: req.user._id, 
      isRead: false 
    });

    res.json({
      success: true,
      count: notifications.length,
      total,
      unreadCount,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: notifications
    });
  } catch (error) {
    console.error('Get user notifications error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error getting notifications' 
    });
  }
};

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!notification) {
      return res.status(404).json({ 
        success: false,
        message: 'Notification not found' 
      });
    }

    notification.isRead = true;
    await notification.save();

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error marking notification as read' 
    });
  }
};

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/mark-all-read
// @access  Private
const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error marking all notifications as read' 
    });
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!notification) {
      return res.status(404).json({ 
        success: false,
        message: 'Notification not found' 
      });
    }

    await notification.deleteOne();

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error deleting notification' 
    });
  }
};

// @desc    Get notification statistics
// @route   GET /api/notifications/stats
// @access  Private
const getNotificationStats = async (req, res) => {
  try {
    const stats = await Notification.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          unread: { $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] } },
          byType: {
            $push: {
              type: '$type',
              isRead: '$isRead'
            }
          }
        }
      }
    ]);

    const result = stats[0] || { total: 0, unread: 0, byType: [] };
    
    // Count by type
    const typeStats = {};
    result.byType.forEach(item => {
      if (!typeStats[item.type]) {
        typeStats[item.type] = { total: 0, unread: 0 };
      }
      typeStats[item.type].total++;
      if (!item.isRead) {
        typeStats[item.type].unread++;
      }
    });

    res.json({
      success: true,
      data: {
        total: result.total,
        unread: result.unread,
        read: result.total - result.unread,
        byType: typeStats
      }
    });
  } catch (error) {
    console.error('Get notification stats error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error getting notification stats' 
    });
  }
};

module.exports = {
  createNotification,
  createNotificationForAllNormalUsers,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  getNotificationStats,
};
