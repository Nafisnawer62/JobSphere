const User = require('../models/User');
const Job = require('../models/Job');

// @desc    Add a job to bookmarks
// @route   POST /api/jobs/:id/bookmark
// @access  Private
exports.addBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const jobId = req.params.id;
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    if (!user.bookmarks.includes(jobId)) {
      user.bookmarks.push(jobId);
      await user.save();
      console.log(`User ${user._id} bookmarked job ${jobId}`); // Debug log
    }
    res.json({ success: true, message: 'Job bookmarked.' });
  } catch (error) {
    console.error('Add bookmark error:', error); // Debug log
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Remove a job from bookmarks
// @route   DELETE /api/jobs/:id/bookmark
// @access  Private
exports.removeBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const jobId = req.params.id;
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.bookmarks = user.bookmarks.filter(
      (id) => id.toString() !== jobId
    );
    await user.save();
    console.log(`User ${user._id} removed bookmark for job ${jobId}`); // Debug log
    res.json({ success: true, message: 'Bookmark removed.' });
  } catch (error) {
    console.error('Remove bookmark error:', error); // Debug log
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get all bookmarked jobs
// @route   GET /api/jobs/bookmarks
// @access  Private
exports.getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('bookmarks');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    console.log(`User ${user._id} has ${user.bookmarks.length} bookmarked jobs`); // Debug log
    res.json({ success: true, data: user.bookmarks });
  } catch (error) {
    console.error('Get bookmarks error:', error); // Debug log
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};
