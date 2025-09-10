const Job = require('../models/Job');
const { createNotificationForAllNormalUsers, createNotification } = require('./notificationController');

// @desc    Get all jobs with search functionality
// @route   GET /api/jobs
// @access  Public
const getAllJobs = async (req, res) => {
  try {
    const { search, location, jobType, experienceLevel, page = 1, limit = 10 } = req.query;
    let query = { isActive: true };

    // Build search query
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (jobType && jobType !== 'all') {
      query.jobType = jobType;
    }

    if (experienceLevel && experienceLevel !== 'all') {
      query.experienceLevel = experienceLevel;
    }

    // Pagination
    const skip = (page - 1) * limit;
    const total = await Job.countDocuments(query);

    const jobs = await Job.find(query)
      .populate('employer', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: jobs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: jobs
    });
  } catch (error) {
    console.error('Get all jobs error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error getting jobs' 
    });
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'name email')
      .populate('applications.applicant', 'name email');

    if (!job) {
      return res.status(404).json({ 
        success: false,
        message: 'Job not found' 
      });
    }

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    console.error('Get job by ID error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error getting job' 
    });
  }
};

// @desc    Create new job (Employer only)
// @route   POST /api/jobs
// @access  Private
const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      jobType,
      experienceLevel,
      description,
      requirements,
      salary,
    } = req.body;

    // Validation
    if (!title || !company || !location || !jobType || !experienceLevel || !description || !requirements) {
      return res.status(400).json({ 
        success: false,
        message: 'Please fill in all required fields' 
      });
    }

    const job = await Job.create({
      title,
      company,
      location,
      jobType,
      experienceLevel,
      description,
      requirements,
      salary,
      employer: req.user._id,
    });

    const populatedJob = await Job.findById(job._id).populate('employer', 'name email');

    // Send notifications to all normal users about the new job posting
    const jobSeekerMessage = `New job posted: ${title} at ${company} in ${location}`;
    await createNotificationForAllNormalUsers(
      jobSeekerMessage,
      'job_posted',
      job._id,
      {
        jobTitle: title,
        company: company,
        location: location,
        jobType: jobType,
        experienceLevel: experienceLevel
      }
    );

    // Send confirmation notification to the employer who posted the job
    const employerMessage = `Job posted successfully: ${title} at ${company} in ${location}. Your job is now live and visible to job seekers.`;
    await createNotification(
      req.user._id,
      employerMessage,
      'job_posted',
      job._id,
      {
        jobTitle: title,
        company: company,
        location: location,
        jobType: jobType,
        experienceLevel: experienceLevel,
        action: 'posted'
      }
    );

    res.status(201).json({
      success: true,
      data: populatedJob
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error creating job' 
    });
  }
};

// @desc    Get employer's jobs
// @route   GET /api/jobs/employer/my-jobs
// @access  Private (Employer only)
const getEmployerJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id })
      .populate('applications.applicant', 'name email')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      totalJobs: jobs.length,
      activeJobs: jobs.filter(job => job.isActive).length,
      totalApplications: jobs.reduce((sum, job) => sum + job.applications.length, 0),
      pendingApplications: jobs.reduce((sum, job) => 
        sum + job.applications.filter(app => app.status === 'pending').length, 0
      )
    };

    res.json({
      success: true,
      stats,
      data: jobs
    });
  } catch (error) {
    console.error('Get employer jobs error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error getting employer jobs' 
    });
  }
};

// @desc    Apply for a job
// @route   POST /api/jobs/:id/apply
// @access  Private
const applyForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ 
        success: false,
        message: 'Job not found' 
      });
    }

    // Check if user is employer
    if (req.user.userType === 'employer') {
      return res.status(403).json({ 
        success: false,
        message: 'Employers cannot apply for jobs' 
      });
    }

    // Check if already applied
    const alreadyApplied = job.applications.find(
      (app) => app.applicant.toString() === req.user._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({ 
        success: false,
        message: 'You have already applied for this job' 
      });
    }

    // Prepare application data
    const applicationData = {
      applicant: req.user._id,
    };

    // Add resume information if file was uploaded
    if (req.file) {
      applicationData.resume = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        uploadDate: new Date()
      };
    }

    job.applications.push(applicationData);

    await job.save();

    // Send notification to employer about new application
    const employerNotificationMessage = `New application received for ${job.title} at ${job.company} from ${req.user.name}`;
    await createNotification(
      job.employer,
      employerNotificationMessage,
      'application_status',
      job._id,
      {
        jobTitle: job.title,
        company: job.company,
        applicantName: req.user.name,
        applicantEmail: req.user.email,
        action: 'new_application'
      }
    );

    res.json({
      success: true,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error applying for job' 
    });
  }
};

// @desc    Get user's applications
// @route   GET /api/jobs/user/my-applications
// @access  Private
const getUserApplications = async (req, res) => {
  try {
    const jobs = await Job.find({
      'applications.applicant': req.user._id,
    }).populate('employer', 'name email');

    const applications = [];
    jobs.forEach((job) => {
      const application = job.applications.find(
        (app) => app.applicant.toString() === req.user._id.toString()
      );
      if (application) {
        applications.push({
          _id: application._id,
          job: {
            _id: job._id,
            title: job.title,
            company: job.company,
            location: job.location,
            jobType: job.jobType,
            employer: job.employer,
          },
          appliedDate: application.appliedDate,
          status: application.status,
          resume: application.resume,
        });
      }
    });

    res.json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Get user applications error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error getting user applications' 
    });
  }
};

// @desc    Get applications for a specific job (Employer only)
// @route   GET /api/jobs/:jobId/applications
// @access  Private (Employer only)
const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId)
      .populate('applications.applicant', 'name email phone userType')
      .select('title company applications employer');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if the employer owns this job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Format applications data
    const applications = job.applications.map(app => ({
      _id: app._id,
      applicant: app.applicant,
      appliedDate: app.appliedDate,
      status: app.status,
      resume: app.resume,
      jobTitle: job.title,
      jobCompany: job.company
    }));

    res.json({
      success: true,
      data: {
        jobId: job._id,
        jobTitle: job.title,
        company: job.company,
        applications: applications,
        totalApplications: applications.length
      }
    });

  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting job applications'
    });
  }
};

// @desc    Update application status (Employer only)
// @route   PATCH /api/jobs/:jobId/applications/:applicationId
// @access  Private (Employer only)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { jobId, applicationId } = req.params;

    // Validate status
    const validStatuses = ['applied', 'under-review', 'shortlisted', 'interview-scheduled', 'rejected', 'hired'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid status' 
      });
    }

    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ 
        success: false,
        message: 'Job not found' 
      });
    }

    // Check if the employer owns this job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
      });
    }

    const application = job.applications.id(applicationId);
    if (!application) {
      return res.status(404).json({ 
        success: false,
        message: 'Application not found' 
      });
    }

    const oldStatus = application.status;
    application.status = status;
    await job.save();

    // Send notification to applicant about status update
    if (oldStatus !== status) {
      const statusMessages = {
        'reviewed': 'Your application is being reviewed',
        'accepted': 'Congratulations! Your application has been accepted',
        'rejected': 'Your application has been declined'
      };
      
      const notificationMessage = `Application Update: ${statusMessages[status] || `Your application status has been updated to ${status}`} for ${job.title} at ${job.company}`;
      
      await createNotification(
        application.applicant,
        notificationMessage,
        'application_status',
        job._id,
        {
          jobTitle: job.title,
          company: job.company,
          oldStatus: oldStatus,
          newStatus: status
        }
      );
    }

    res.json({
      success: true,
      message: 'Application status updated successfully'
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error updating application status' 
    });
  }
};

// @desc    Delete job (Employer only)
// @route   DELETE /api/jobs/:id
// @access  Private (Employer only)
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ 
        success: false,
        message: 'Job not found' 
      });
    }

    // Check if the employer owns this job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
      });
    }

    // Soft delete by setting isActive to false
    job.isActive = false;
    await job.save();

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error deleting job' 
    });
  }
};

// @desc    Cancel user's job application
// @route   DELETE /api/jobs/:id/application
// @access  Private
const cancelApplication = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ 
        success: false,
        message: 'Job not found' 
      });
    }

    // Find the user's application
    const applicationIndex = job.applications.findIndex(
      (app) => app.applicant.toString() === req.user._id.toString()
    );

    if (applicationIndex === -1) {
      return res.status(404).json({ 
        success: false,
        message: 'Application not found' 
      });
    }

    // Check if application can be cancelled (only pending applications)
    const application = job.applications[applicationIndex];
    if (application.status !== 'pending') {
      return res.status(400).json({ 
        success: false,
        message: `Cannot cancel application with status: ${application.status}` 
      });
    }

    // Remove the application
    job.applications.splice(applicationIndex, 1);
    await job.save();

    console.log(`User ${req.user._id} cancelled application for job ${job._id}`); // Debug log

    res.json({
      success: true,
      message: 'Application cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel application error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error cancelling application' 
    });
  }
};

module.exports = {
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
};
