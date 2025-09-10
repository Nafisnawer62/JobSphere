const express = require('express');
const {
  getAllJobs,
  getJobById,
  createJob,
  getEmployerJobs,
  applyForJob,
  getUserApplications,
  getJobApplications,
  updateApplicationStatus,
  deleteJob,
  cancelApplication,
} = require('../controllers/jobController');
const bookmarkController = require('../controllers/bookmarkController');
const { protect, employerOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Specific routes must come BEFORE parameterized routes to avoid conflicts

// Bookmark routes (must come before /:id)
router.get('/bookmarks', protect, bookmarkController.getBookmarks);

// Employer routes (must come before /:id)
router.get('/employer/my-jobs', protect, employerOnly, getEmployerJobs);

// User routes (must come before /:id)
router.get('/user/my-applications', protect, getUserApplications);

// Public routes
router.get('/', getAllJobs);
router.get('/:id', getJobById);

// Resume download route
router.get('/resume/:filename', protect, (req, res) => {
  const path = require('path');
  const fs = require('fs');
  const filePath = path.join(__dirname, '../uploads/resumes', req.params.filename);
  
  if (fs.existsSync(filePath)) {
    res.download(filePath);
  } else {
    res.status(404).json({ success: false, message: 'Resume not found' });
  }
});

// Bookmark routes for specific jobs
router.post('/:id/bookmark', protect, bookmarkController.addBookmark);
router.delete('/:id/bookmark', protect, bookmarkController.removeBookmark);

// Protected routes
router.post('/', protect, employerOnly, createJob);
router.delete('/:id', protect, employerOnly, deleteJob);
router.post('/:id/apply', protect, upload.single('resume'), applyForJob);
router.delete('/:id/application', protect, cancelApplication);

// Application management routes
router.get('/:jobId/applications', protect, employerOnly, getJobApplications);
router.patch('/:jobId/applications/:applicationId', protect, employerOnly, updateApplicationStatus);

module.exports = router;
