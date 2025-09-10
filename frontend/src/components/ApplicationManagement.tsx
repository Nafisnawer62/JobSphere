import React, { useState, useEffect } from 'react';
import { jobService } from '../services/api';
import { Application } from '../types';

interface ApplicationManagementProps {
  jobId: string;
  jobTitle: string;
  onClose: () => void;
}

interface JobApplicationsData {
  jobId: string;
  jobTitle: string;
  company: string;
  applications: Application[];
  totalApplications: number;
}

const ApplicationManagement: React.FC<ApplicationManagementProps> = ({ jobId, jobTitle, onClose }) => {
  const [applicationsData, setApplicationsData] = useState<JobApplicationsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string>('');

  const statusOptions = [
    { value: 'applied', label: 'Applied', color: '#6c757d' },
    { value: 'under-review', label: 'Under Review', color: '#17a2b8' },
    { value: 'shortlisted', label: 'Shortlisted', color: '#ffc107' },
    { value: 'interview-scheduled', label: 'Interview Scheduled', color: '#fd7e14' },
    { value: 'rejected', label: 'Rejected', color: '#dc3545' },
    { value: 'hired', label: 'Hired', color: '#28a745' },
  ];

  const getStatusDisplay = (status: string) => {
    const statusOption = statusOptions.find(option => option.value === status);
    return statusOption || { value: status, label: status, color: '#6c757d' };
  };

  useEffect(() => {
    fetchApplications();
  }, [jobId]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await jobService.getJobApplications(jobId);
      if (response.success) {
        setApplicationsData(response.data);
      } else {
        setError('Failed to fetch applications');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId: string, newStatus: string) => {
    try {
      setUpdating(applicationId);
      const response = await jobService.updateApplicationStatus(jobId, applicationId, newStatus);
      
      if (response.success) {
        // Update the local state
        setApplicationsData(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            applications: prev.applications.map(app =>
              app._id === applicationId ? { ...app, status: newStatus as any } : app
            )
          };
        });
      } else {
        setError('Failed to update status');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div className="spinner"></div>
          <p>Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        width: '100%',
        maxWidth: '1200px',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid #ddd',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ margin: 0, marginBottom: '0.5rem' }}>Manage Applications</h2>
            <p style={{ margin: 0, color: '#666' }}>
              {applicationsData?.jobTitle} • {applicationsData?.totalApplications} applications
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ×
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            padding: '1rem',
            backgroundColor: '#f8d7da',
            color: '#721c24',
            borderBottom: '1px solid #ddd'
          }}>
            {error}
          </div>
        )}

        {/* Applications List */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          {applicationsData && applicationsData.applications.length === 0 ? (
            <div style={{
              padding: '3rem',
              textAlign: 'center',
              color: '#666'
            }}>
              <p>No applications received yet.</p>
            </div>
          ) : (
            <div style={{ padding: '1rem' }}>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {applicationsData?.applications.map((application) => {
                  const statusDisplay = getStatusDisplay(application.status);
                  return (
                    <div
                      key={application._id}
                      style={{
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '1.5rem',
                        backgroundColor: '#f9f9f9'
                      }}
                    >
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 200px 200px 120px',
                        gap: '1rem',
                        alignItems: 'center'
                      }}>
                        {/* Applicant Info */}
                        <div>
                          <h4 style={{ margin: '0 0 0.5rem 0' }}>{application.applicant.name}</h4>
                          <p style={{ margin: '0 0 0.25rem 0', color: '#666' }}>{application.applicant.email}</p>
                          {application.applicant.phone && (
                            <p style={{ margin: '0 0 0.25rem 0', color: '#666' }}>{application.applicant.phone}</p>
                          )}
                          <p style={{ margin: 0, fontSize: '0.875rem', color: '#999' }}>
                            Applied: {formatDate(application.appliedDate)}
                          </p>
                        </div>

                        {/* Status Selector */}
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                            Status:
                          </label>
                          <select
                            value={application.status}
                            onChange={(e) => handleStatusUpdate(application._id, e.target.value)}
                            disabled={updating === application._id}
                            style={{
                              width: '100%',
                              padding: '0.5rem',
                              border: '1px solid #ddd',
                              borderRadius: '4px',
                              backgroundColor: statusDisplay.color,
                              color: 'white',
                              fontWeight: 'bold'
                            }}
                          >
                            {statusOptions.map(option => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {updating === application._id && (
                            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', color: '#666' }}>
                              Updating...
                            </p>
                          )}
                        </div>

                        {/* Current Status Display */}
                        <div>
                          <span style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '20px',
                            backgroundColor: statusDisplay.color,
                            color: 'white',
                            fontSize: '0.875rem',
                            fontWeight: 'bold'
                          }}>
                            {statusDisplay.label}
                          </span>
                        </div>

                        {/* Resume Action */}
                        <div>
                          {application.resume ? (
                            <button
                              onClick={() => jobService.viewResume(application.resume!.filename)}
                              style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: '#007bff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.875rem'
                              }}
                            >
                              📄 View Resume
                            </button>
                          ) : (
                            <span style={{ color: '#666', fontSize: '0.875rem' }}>No resume</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationManagement;
