const User = require('../models/User');
const Job = require('../models/Job');
const Message = require('../models/Message');
const mongoose = require('mongoose');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const userType = req.query.userType; // Filter by user type
    const status = req.query.status; // Filter by status
    const search = req.query.search; // Search by name or email

    // Build filter query
    let filter = { userType: { $ne: 'admin' } }; // Don't show other admins

    if (userType && ['normal', 'employer'].includes(userType)) {
      filter.userType = userType;
    }

    if (status && ['active', 'banned'].includes(status)) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Get users with pagination
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    // Get total count for pagination
    const totalUsers = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          totalPages: Math.ceil(totalUsers / limit),
          totalUsers,
          hasNextPage: page < Math.ceil(totalUsers / limit),
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

// @desc    Get user statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ userType: { $ne: 'admin' } });
    const normalUsers = await User.countDocuments({ userType: 'normal' });
    const employers = await User.countDocuments({ userType: 'employer' });
    const bannedUsers = await User.countDocuments({ status: 'banned', userType: { $ne: 'admin' } });
    const totalJobs = await Job.countDocuments();
    const totalMessages = await Message.countDocuments();

    // Recent registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
      userType: { $ne: 'admin' }
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        normalUsers,
        employers,
        bannedUsers,
        totalJobs,
        totalMessages,
        recentUsers
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};

// @desc    Ban a user
// @route   PUT /api/admin/users/:id/ban
// @access  Private (Admin only)
const banUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate user ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    // Find user
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow banning admins
    if (user.userType === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot ban admin users'
      });
    }

    // Don't allow banning if already banned
    if (user.status === 'banned') {
      return res.status(400).json({
        success: false,
        message: 'User is already banned'
      });
    }

    // Ban user
    user.status = 'banned';
    await user.save();

    res.json({
      success: true,
      message: 'User has been banned successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        status: user.status
      }
    });

  } catch (error) {
    console.error('Ban user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while banning user'
    });
  }
};

// @desc    Unban a user
// @route   PUT /api/admin/users/:id/unban
// @access  Private (Admin only)
const unbanUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate user ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    // Find user
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow unbanning if already active
    if (user.status === 'active') {
      return res.status(400).json({
        success: false,
        message: 'User is already active'
      });
    }

    // Unban user
    user.status = 'active';
    await user.save();

    res.json({
      success: true,
      message: 'User has been unbanned successfully',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        status: user.status
      }
    });

  } catch (error) {
    console.error('Unban user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while unbanning user'
    });
  }
};

// @desc    Delete a user permanently
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate user ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    // Find user
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow deleting admins
    if (user.userType === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    // Start a transaction to clean up related data
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Delete user's jobs if employer
      if (user.userType === 'employer') {
        await Job.deleteMany({ user: id }, { session });
      }

      // Delete user's messages
      await Message.deleteMany({
        $or: [{ sender: id }, { receiver: id }]
      }, { session });

      // Delete the user
      await User.findByIdAndDelete(id, { session });

      // Commit the transaction
      await session.commitTransaction();

      res.json({
        success: true,
        message: 'User and all related data have been deleted successfully'
      });

    } catch (transactionError) {
      // Abort the transaction on error
      await session.abortTransaction();
      throw transactionError;
    } finally {
      session.endSession();
    }

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting user'
    });
  }
};

// @desc    Get user details by ID
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate user ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    // Find user
    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get additional stats for this user
    let additionalData = {};

    if (user.userType === 'employer') {
      additionalData.jobsPosted = await Job.countDocuments({ user: id });
    }

    additionalData.messagesCount = await Message.countDocuments({
      $or: [{ sender: id }, { receiver: id }]
    });

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        ...additionalData
      }
    });

  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user details'
    });
  }
};

module.exports = {
  getAllUsers,
  getUserStats,
  banUser,
  unbanUser,
  deleteUser,
  getUserById
};
