import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService } from '../services/api';
import { Job } from '../types';
import AdminDashboard from './AdminDashboard';
import ApplicationManagement from '../components/ApplicationManagement';

interface DashboardStats {
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  pendingApplications: number;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    pendingApplications: 0,
  });
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [bookmarkedJobs, setBookmarkedJobs] = useState<Job[]>([]);
  const [showApplicationManagement, setShowApplicationManagement] = useState(false);
  const [selectedJobForManagement, setSelectedJobForManagement] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    // Admin users get their own dashboard
    if (user.userType === 'admin') {
      setLoading(false); // Set loading false for admin users
      return;
    }
    fetchDashboardData();
    fetchBookmarkedJobs();
  }, [user, navigate]);

  const fetchBookmarkedJobs = async () => {
    try {
      console.log('Fetching bookmarked jobs...'); // Debug log
      const data = await jobService.getBookmarks();
      console.log('Dashboard bookmarked jobs:', data); // Debug log
      setBookmarkedJobs(data);
    } catch (error) {
      console.error('Error fetching bookmarked jobs:', error); // Debug log
      setBookmarkedJobs([]);
    }
  };

  const handleCancelApplication = async (jobId: string, jobTitle: string) => {
    if (!window.confirm(`Are you sure you want to cancel your application for "${jobTitle}"?`)) {
      return;
    }

    try {
      await jobService.cancelApplication(jobId);
      alert('Application cancelled successfully!');
      // Refresh applications list
      fetchDashboardData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to cancel application');
    }
  };

  const handleManageApplications = (jobId: string, jobTitle: string) => {
    setSelectedJobForManagement({ id: jobId, title: jobTitle });
    setShowApplicationManagement(true);
  };

  const handleCloseApplicationManagement = () => {
    setShowApplicationManagement(false);
    setSelectedJobForManagement(null);
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      if (user?.userType === 'employer') {
        const response = await jobService.getEmployerJobs();
        setJobs(response.data || []);
        setStats(response.stats || stats);
      } else {
        const response = await jobService.getUserApplications();
        setApplications(response.data || []);
        setStats({
          totalJobs: 0,
          activeJobs: 0,
          totalApplications: response.count || 0,
          pendingApplications: (response.data || []).filter((app: any) => app.status === 'pending').length,
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  // Render admin dashboard only for admin users
  if (user && user.userType === 'admin') {
    return <AdminDashboard />;
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'applied':
        return '#007bff';
      case 'under-review':
        return '#ffc107';
      case 'shortlisted':
        return '#17a2b8';
      case 'interview-scheduled':
        return '#fd7e14';
      case 'hired':
        return '#28a745';
      case 'rejected':
        return '#dc3545';
      // Legacy status support
      case 'pending':
        return '#ffc107';
      case 'reviewed':
        return '#17a2b8';
      case 'accepted':
        return '#28a745';
      default:
        return '#6c757d';
    }
  };

  const formatStatusDisplay = (status: string) => {
    return status.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
          <div>
            <h1>
              {user?.userType === 'employer' ? 'Employer Dashboard' : 'Job Seeker Dashboard'}
            </h1>
            <p>Welcome back, {user?.name || 'User'}!</p>
          </div>
          <Link 
            to="/update-profile" 
            className="btn btn-outline-primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '0.5rem'
            }}
          >
            ⚙️ Update Profile
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          {user && user.userType === 'employer' ? (
            <>
              <div className="stat-card">
                <h3>{stats.totalJobs}</h3>
                <p>Total Jobs</p>
              </div>
              <div className="stat-card">
                <h3>{stats.activeJobs}</h3>
                <p>Active Jobs</p>
              </div>
              <div className="stat-card">
                <h3>{stats.totalApplications}</h3>
                <p>Total Applications</p>
              </div>
              <div className="stat-card">
                <h3>{stats.pendingApplications}</h3>
                <p>Pending Applications</p>
              </div>
            </>
          ) : (
            <>
              <div className="stat-card">
                <h3>0</h3>
                <p>Jobs Applied</p>
              </div>
              <div className="stat-card">
                <h3>{stats.totalApplications}</h3>
                <p>Total Applications</p>
              </div>
              <div className="stat-card">
                <h3>{stats.pendingApplications}</h3>
                <p>Pending Applications</p>
              </div>
              <div className="stat-card">
                <h3>0</h3>
                <p>Interviews</p>
              </div>
            </>
          )}
        </div>

        {/* Employer Dashboard Content */}
        {user && user.userType === 'employer' && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2>My Jobs</h2>
              <Link to="/post-job" className="btn btn-primary">
                Post New Job
              </Link>
            </div>

            {jobs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                <p>You haven't posted any jobs yet.</p>
                <Link to="/post-job" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Post Your First Job
                </Link>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Company</th>
                      <th>Location</th>
                      <th>Applications</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job._id}>
                        <td>{job.title}</td>
                        <td>{job.company}</td>
                        <td>{job.location}</td>
                        <td>{job.applications?.length || 0}</td>
                        <td>
                          <span 
                            style={{ 
                              padding: '0.25rem 0.5rem', 
                              borderRadius: '4px', 
                              fontSize: '0.875rem',
                              backgroundColor: job.isActive ? '#d4edda' : '#f8d7da',
                              color: job.isActive ? '#155724' : '#721c24'
                            }}
                          >
                            {job.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>{formatDate(job.createdAt)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link 
                              to={`/job/${job._id}`} 
                              className="btn btn-secondary"
                              style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                            >
                              View
                            </Link>
                            <button
                              onClick={() => handleManageApplications(job._id, job.title)}
                              className="btn btn-primary"
                              style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                            >
                              Manage Apps ({job.applications?.length || 0})
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Job Seeker Dashboard Content */}
        {user && user.userType === 'normal' && (
          <div className="card">
            <h2 style={{ marginBottom: '2rem' }}>Recent Applications</h2>

            {applications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ margin: '1rem auto', opacity: 0.5 }}>
                  <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <p>No jobs found</p>
                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Try adjusting your search criteria</p>
                <Link to="/browse-jobs" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Browse Jobs
                </Link>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Job</th>
                      <th>Company</th>
                      <th>Location</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th>Resume</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((application) => (
                      <tr key={application._id}>
                        <td>{application.job.title}</td>
                        <td>{application.job.company}</td>
                        <td>{application.job.location}</td>
                        <td>{formatDate(application.appliedDate)}</td>
                        <td>
                          <span 
                            style={{ 
                              padding: '0.25rem 0.5rem', 
                              borderRadius: '4px', 
                              fontSize: '0.875rem',
                              backgroundColor: getStatusBadgeColor(application.status) + '20',
                              color: getStatusBadgeColor(application.status),
                              fontWeight: '500'
                            }}
                          >
                            {formatStatusDisplay(application.status)}
                          </span>
                        </td>
                        <td>
                          {application.resume ? (
                            <span style={{ fontSize: '0.875rem', color: '#28a745' }}>
                              📄 Uploaded
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.875rem', color: '#6c757d' }}>
                              No resume
                            </span>
                          )}
                        </td>
                        <td>
                          {(application as any).resume ? (
                            <button
                              onClick={() => jobService.viewResume((application as any).resume.filename)}
                              style={{ 
                                background: 'none',
                                border: 'none',
                                color: '#007bff', 
                                textDecoration: 'underline',
                                fontSize: '0.75rem',
                                cursor: 'pointer'
                              }}
                            >
                              📄 View Resume
                            </button>
                          ) : (
                            <span style={{ color: '#666', fontSize: '0.75rem' }}>No resume</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <Link 
                              to={`/job/${application.job._id}`} 
                              className="btn btn-secondary"
                              style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                            >
                              View Job
                            </Link>
                            {application.status === 'pending' && (
                              <button
                                onClick={() => handleCancelApplication(application.job._id, application.job.title)}
                                style={{
                                  fontSize: '0.75rem',
                                  padding: '0.25rem 0.5rem',
                                  border: '1px solid #dc3545',
                                  borderRadius: '4px',
                                  backgroundColor: 'transparent',
                                  color: '#dc3545',
                                  cursor: 'pointer',
                                }}
                                title="Cancel Application"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Bookmarked Jobs Section */}
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2 style={{ marginBottom: '2rem' }}>Bookmarked Jobs</h2>
        {bookmarkedJobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            <p>No bookmarked jobs yet.</p>
            <Link to="/browse-jobs" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookmarkedJobs.map((job) => (
                  <tr key={job._id}>
                    <td>{job.title}</td>
                    <td>{job.company}</td>
                    <td>{job.location}</td>
                    <td>{job.jobType}</td>
                    <td>
                      <Link to={`/job/${job._id}`} className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </div>
      
      {/* Application Management Modal */}
      {showApplicationManagement && selectedJobForManagement && (
        <ApplicationManagement
          jobId={selectedJobForManagement.id}
          jobTitle={selectedJobForManagement.title}
          onClose={handleCloseApplicationManagement}
        />
      )}
    </div>
  );
};

export default Dashboard;
