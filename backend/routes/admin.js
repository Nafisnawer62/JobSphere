const express = require('express');
const {
  getAllUsers,
  getUserStats,
  banUser,
  unbanUser,
  deleteUser,
  getUserById
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

// @route   GET /api/admin/stats
// @desc    Get platform statistics
// @access  Private (Admin only)
router.get('/stats', getUserStats);

// @route   GET /api/admin/users
// @desc    Get all users with pagination and filters
// @access  Private (Admin only)
router.get('/users', getAllUsers);

// @route   GET /api/admin/users/:id
// @desc    Get user details by ID
// @access  Private (Admin only)
router.get('/users/:id', getUserById);

// @route   PUT /api/admin/users/:id/ban
// @desc    Ban a user
// @access  Private (Admin only)
router.put('/users/:id/ban', banUser);

// @route   PUT /api/admin/users/:id/unban
// @desc    Unban a user
// @access  Private (Admin only)
router.put('/users/:id/unban', unbanUser);

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user permanently
// @access  Private (Admin only)
router.delete('/users/:id', deleteUser);

module.exports = router;
