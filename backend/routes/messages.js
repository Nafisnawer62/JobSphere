const express = require('express');
const {
  sendMessage,
  getConversations,
  getMessages,
  markMessagesAsRead
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All message routes require authentication
router.use(protect);

// @route   POST /api/messages/send
// @desc    Send a new message
// @access  Private
router.post('/send', sendMessage);

// @route   GET /api/messages/conversations
// @desc    Get all conversations for current user
// @access  Private
router.get('/conversations', getConversations);

// @route   GET /api/messages/:userId
// @desc    Get messages between current user and another user
// @access  Private
router.get('/:userId', getMessages);

// @route   PUT /api/messages/read/:userId
// @desc    Mark messages as read
// @access  Private
router.put('/read/:userId', markMessagesAsRead);

module.exports = router;
