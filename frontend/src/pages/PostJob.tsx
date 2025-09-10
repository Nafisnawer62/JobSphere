import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService } from '../services/api';
import { JobFormData } from '../types';

const PostJob: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState<JobFormData>({
    title: '',
    company: '',
    location: '',
    jobType: 'full-time',
    experienceLevel: 'entry',
    description: '',
    requirements: '',
    salary: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if not employer
  React.useEffect(() => {
    if (!user || user.userType !== 'employer') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.title || !formData.company || !formData.location || !formData.description || !formData.requirements) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      await jobService.createJob(formData);
      alert('Job posted successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.userType !== 'employer') {
    return null;
  }

  return (
    <div className="main-content">
      <div className="container">
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1>Post a New Job</h1>
            <p style={{ color: '#666', marginTop: '0.5rem' }}>
              Fill out the details below to post your job listing
            </p>
          </div>

          {error && (
            <div className="error-message" style={{ textAlign: 'center', marginBottom: '2rem', padding: '1rem', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '4px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label htmlFor="title">Job Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  className="form-control"
                  placeholder="e.g. Senior Software Engineer"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="company">Company Name *</label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  className="form-control"
                  placeholder="e.g. TechCorp Inc."
                  value={formData.company}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label htmlFor="location">Location *</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  className="form-control"
                  placeholder="e.g. New York, NY"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="jobType">Job Type *</label>
                <select
                  id="jobType"
                  name="jobType"
                  className="form-control"
                  value={formData.jobType}
                  onChange={handleChange}
                  required
                >
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                  <option value="freelance">Freelance</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="experienceLevel">Experience Level *</label>
                <select
                  id="experienceLevel"
                  name="experienceLevel"
                  className="form-control"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  required
                >
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior Level</option>
                  <option value="executive">Executive</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="salary">Salary (Optional)</label>
              <input
                type="text"
                id="salary"
                name="salary"
                className="form-control"
                placeholder="e.g. $80,000 - $120,000 per year"
                value={formData.salary}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Job Description *</label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                rows={6}
                placeholder="Describe the role, responsibilities, and what the ideal candidate looks like..."
                value={formData.description}
                onChange={handleChange}
                required
                style={{ resize: 'vertical' }}
              />
              <small style={{ color: '#666', fontSize: '0.875rem' }}>
                Provide a detailed description of the job role and responsibilities.
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="requirements">Requirements *</label>
              <textarea
                id="requirements"
                name="requirements"
                className="form-control"
                rows={6}
                placeholder="List the required skills, qualifications, and experience..."
                value={formData.requirements}
                onChange={handleChange}
                required
                style={{ resize: 'vertical' }}
              />
              <small style={{ color: '#666', fontSize: '0.875rem' }}>
                List the essential qualifications, skills, and experience required for this position.
              </small>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn btn-secondary"
                style={{ minWidth: '120px' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ minWidth: '120px' }}
              >
                {loading ? 'Posting...' : 'Post Job'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostJob;
