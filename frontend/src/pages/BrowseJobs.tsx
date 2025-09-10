import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { jobService } from '../services/api';
import { Job } from '../types';
import { useAuth } from '../context/AuthContext';
import JobApplicationModal from '../components/JobApplicationModal';

const BrowseJobs: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [applicationModal, setApplicationModal] = useState<{
    isOpen: boolean;
    jobId: string;
    jobTitle: string;
    company: string;
  }>({
    isOpen: false,
    jobId: '',
    jobTitle: '',
    company: '',
  });
  const [userApplications, setUserApplications] = useState<string[]>([]);
  useEffect(() => {
    if (user) {
      fetchBookmarks();
      fetchUserApplications();
    }
  }, [user]);

  const fetchUserApplications = async () => {
    try {
      const response = await jobService.getUserApplications();
      const appliedJobIds = response.data.map((app: any) => app.job._id);
      setUserApplications(appliedJobIds);
    } catch (error) {
      setUserApplications([]);
    }
  };

  const fetchBookmarks = async () => {
    try {
      const data = await jobService.getBookmarks();
      console.log('Fetched bookmarks:', data); // Debug log
      setBookmarks(data.map((job: any) => (typeof job === 'string' ? job : job._id)));
    } catch (error) {
      console.error('Error fetching bookmarks:', error); // Debug log
      setBookmarks([]);
    }
  };
  const handleBookmark = async (jobId: string, isBookmarked: boolean) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      console.log('Bookmark action:', isBookmarked ? 'remove' : 'add', 'for job:', jobId); // Debug log
      if (isBookmarked) {
        await jobService.removeBookmark(jobId);
        setBookmarks((prev) => prev.filter((id) => id !== jobId));
        console.log('Bookmark removed successfully'); // Debug log
      } else {
        await jobService.addBookmark(jobId);
        setBookmarks((prev) => [...prev, jobId]);
        console.log('Bookmark added successfully'); // Debug log
      }
    } catch (error) {
      console.error('Failed to update bookmark:', error); // Debug log
      alert('Failed to update bookmark');
    }
  };
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    jobType: searchParams.get('jobType') || 'all',
    experienceLevel: 'all',
  });

  useEffect(() => {
    fetchJobs();
  }, [searchParams]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchParams.get('search') || '',
        location: searchParams.get('location') || '',
        jobType: searchParams.get('jobType') || undefined,
        experienceLevel: filters.experienceLevel !== 'all' ? filters.experienceLevel : undefined,
      };

      const response = await jobService.getAllJobs(params);
      setJobs(response.data || []);
      setTotalJobs(response.total || response.data?.length || 0);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.location) params.append('location', filters.location);
    if (filters.jobType && filters.jobType !== 'all') params.append('jobType', filters.jobType);
    
    navigate(`/browse-jobs?${params.toString()}`);
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      location: '',
      jobType: 'all',
      experienceLevel: 'all',
    });
    navigate('/browse-jobs');
  };

  const handleApply = async (jobId: string, resumeFile?: File) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.userType === 'employer') {
      alert('Employers cannot apply for jobs');
      return;
    }

    try {
      await jobService.applyForJob(jobId, resumeFile);
      alert('Application submitted successfully!');
      // Refresh jobs and applications to update status
      fetchJobs();
      fetchUserApplications();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to apply for job');
    }
  };

  const handleCancelApplication = async (jobId: string, jobTitle: string) => {
    if (!window.confirm(`Are you sure you want to cancel your application for "${jobTitle}"?`)) {
      return;
    }

    try {
      await jobService.cancelApplication(jobId);
      alert('Application cancelled successfully!');
      // Refresh applications to update status
      fetchUserApplications();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to cancel application');
    }
  };

  const openApplicationModal = (job: Job) => {
    setApplicationModal({
      isOpen: true,
      jobId: job._id,
      jobTitle: job.title,
      company: job.company,
    });
  };

  const closeApplicationModal = () => {
    setApplicationModal({
      isOpen: false,
      jobId: '',
      jobTitle: '',
      company: '',
    });
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="main-content">
      <div className="container">
        <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>Browse Jobs</h1>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '2rem' }}>
          {totalJobs} jobs found
        </p>

        {/* Filters Sidebar */}
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem', alignItems: 'start' }}>
          <div className="card" style={{ position: 'sticky', top: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h3>Filter Jobs</h3>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 3H2L10 12.46V19L14 21V12.46L22 3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>

            <form onSubmit={handleSearch}>
              <div className="form-group">
                <label htmlFor="search">Search</label>
                <input
                  type="text"
                  id="search"
                  name="search"
                  className="form-control"
                  placeholder="Job title or keyword"
                  value={filters.search}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="location">Location</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  className="form-control"
                  placeholder="City, State"
                  value={filters.location}
                  onChange={handleFilterChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="jobType">Job Type</label>
                <select
                  id="jobType"
                  name="jobType"
                  className="form-control"
                  value={filters.jobType}
                  onChange={handleFilterChange}
                >
                  <option value="all">All Job Types</option>
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                  <option value="freelance">Freelance</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="experienceLevel">Experience Level</label>
                <select
                  id="experienceLevel"
                  name="experienceLevel"
                  className="form-control"
                  value={filters.experienceLevel}
                  onChange={handleFilterChange}
                >
                  <option value="all">All Levels</option>
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior Level</option>
                  <option value="executive">Executive</option>
                </select>
              </div>

              <div className="form-group">
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
                  Apply Filters
                </button>
                <button 
                  type="button" 
                  onClick={handleClearFilters} 
                  className="btn btn-secondary" 
                  style={{ width: '100%' }}
                >
                  Clear Filters
                </button>
              </div>
            </form>
          </div>

          {/* Job Listings */}
          <div>
            {jobs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#666' }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ margin: '1rem auto', opacity: 0.5 }}>
                  <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <h3 style={{ marginBottom: '1rem' }}>No jobs found</h3>
                <p>Try adjusting your search criteria</p>
              </div>
            ) : (
              <div className="job-listings">
                {jobs.map((job) => {
                  const isBookmarked = bookmarks.includes(job._id);
                  const hasApplied = userApplications.includes(job._id);
                  return (
                    <div key={job._id} className="job-card">
                      <div className="job-header">
                        <div>
                          <h3 className="job-title">{job.title}</h3>
                          <p className="job-company">{job.company}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          {job.salary && (
                            <p style={{ color: '#007bff', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                              {job.salary}
                            </p>
                          )}
                          <p style={{ color: '#666', fontSize: '0.9rem' }}>
                            Posted {formatDate(job.createdAt)}
                          </p>
                          {user && (
                            <button
                              onClick={() => handleBookmark(job._id, isBookmarked)}
                              title={isBookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
                              style={{ 
                                background: isBookmarked ? '#007bff' : 'transparent',
                                border: '2px solid #007bff',
                                borderRadius: '4px',
                                color: isBookmarked ? 'white' : '#007bff',
                                cursor: 'pointer', 
                                marginTop: '0.5rem',
                                padding: '4px 8px',
                                fontSize: '12px',
                                fontWeight: 'bold'
                              }}
                            >
                              {isBookmarked ? '★ SAVED' : '☆ SAVE'}
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="job-meta">
                        <span>📍 {job.location}</span>
                        <span>💼 {job.jobType.replace('-', ' ').toUpperCase()}</span>
                        <span>📈 {job.experienceLevel.toUpperCase()}</span>
                      </div>
                      <p className="job-description">
                        {job.description.length > 200
                          ? `${job.description.substring(0, 200)}...`
                          : job.description}
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => navigate(`/job/${job._id}`)}
                            className="btn btn-outline"
                          >
                            View Details
                          </button>
                          {user && (
                            <button
                              onClick={() => handleBookmark(job._id, isBookmarked)}
                              style={{
                                background: isBookmarked ? '#28a745' : 'transparent',
                                border: '2px solid #28a745',
                                borderRadius: '4px',
                                color: isBookmarked ? 'white' : '#28a745',
                                cursor: 'pointer',
                                padding: '8px 12px',
                                fontSize: '14px',
                                fontWeight: 'bold',
                                transition: 'all 0.2s'
                              }}
                              title={isBookmarked ? 'Remove from Bookmarks' : 'Add to Bookmarks'}
                            >
                              {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
                            </button>
                          )}
                        </div>
                        {user && user.userType === 'normal' && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {hasApplied ? (
                              <button
                                onClick={() => handleCancelApplication(job._id, job.title)}
                                style={{
                                  padding: '8px 12px',
                                  border: '1px solid #dc3545',
                                  borderRadius: '4px',
                                  backgroundColor: 'transparent',
                                  color: '#dc3545',
                                  cursor: 'pointer',
                                  fontSize: '14px',
                                  fontWeight: 'bold',
                                }}
                              >
                                Cancel Application
                              </button>
                            ) : (
                              <button
                                onClick={() => openApplicationModal(job)}
                                className="btn btn-primary"
                              >
                                Apply Now
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Job Application Modal */}
      <JobApplicationModal
        jobTitle={applicationModal.jobTitle}
        company={applicationModal.company}
        isOpen={applicationModal.isOpen}
        onClose={closeApplicationModal}
        onSubmit={(resumeFile) => handleApply(applicationModal.jobId, resumeFile)}
      />
    </div>
  );
};

export default BrowseJobs;
