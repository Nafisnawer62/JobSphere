const mongoose = require('mongoose');

const jobSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    jobType: {
      type: String,
      required: true,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance'],
    },
    experienceLevel: {
      type: String,
      required: true,
      enum: ['entry', 'mid', 'senior', 'executive'],
    },
    description: {
      type: String,
      required: true,
    },
    requirements: {
      type: String,
      required: true,
    },
    salary: {
      type: String,
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    applications: [{
      applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      appliedDate: {
        type: Date,
        default: Date.now,
      },
      status: {
        type: String,
        enum: ['applied', 'under-review', 'shortlisted', 'interview-scheduled', 'rejected', 'hired'],
        default: 'applied',
      },
      resume: {
        filename: {
          type: String,
        },
        originalName: {
          type: String,
        },
        path: {
          type: String,
        },
        uploadDate: {
          type: Date,
          default: Date.now,
        }
      },
    }],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Job', jobSchema);
