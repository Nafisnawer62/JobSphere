const express = require('express');
const router = express.Router();
const { updateProfile, uploadResume } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Profile routes
router.put('/update', protect, updateProfile);
router.post('/resume', protect, upload.single('resume'), uploadResume);

module.exports = router;
