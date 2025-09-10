const User = require('../models/User');

// @desc    Update user profile
// @route   PUT /api/profile/update
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    
    // Validation
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Name is required'
      });
    }

    // Find user and update
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update fields
    user.name = name.trim();
    if (phone) {
      user.phone = phone.trim();
    }

    const updatedUser = await user.save();

    // Remove password from response
    const userResponse = {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      userType: updatedUser.userType,
      status: updatedUser.status,
      resume: updatedUser.resume,
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: userResponse
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating profile'
    });
  }
};

// @desc    Upload user resume
// @route   POST /api/profile/resume
// @access  Private
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume file'
      });
    }

    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update user with resume info
    user.resume = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      uploadDate: new Date()
    };

    const updatedUser = await user.save();

    // Remove password from response
    const userResponse = {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      userType: updatedUser.userType,
      status: updatedUser.status,
      resume: updatedUser.resume,
    };

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      data: userResponse
    });

  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error uploading resume'
    });
  }
};

module.exports = {
  updateProfile,
  uploadResume
};
