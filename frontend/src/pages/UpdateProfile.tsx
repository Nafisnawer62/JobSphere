import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { profileService } from '../services/api';
import { fileUtils } from '../utils/fileUtils';

const UpdateProfile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });
  const [loading, setLoading] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeError, setResumeError] = useState<string>('');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [resumeUploading, setResumeUploading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleResumeSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate resume file
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      setResumeError('Please upload a PDF or Word document (.pdf, .doc, .docx)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setResumeError('Resume file size should be less than 5MB');
      return;
    }

    setResumeFile(file);
    setResumeError('');
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setMessage(null);

      const response = await profileService.updateProfile({
        name: formData.name.trim(),
        phone: formData.phone.trim() || undefined
      });

      if (response.success) {
        // Update user in context
        updateUser(response.data);
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      }
    } catch (error: any) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to update profile' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return;

    try {
      setResumeUploading(true);
      setMessage(null);

      const response = await profileService.uploadResume(resumeFile);

      if (response.success) {
        // Update user in context
        updateUser(response.data);
        setResumeFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        setMessage({ type: 'success', text: 'Resume uploaded successfully!' });
      }
    } catch (error: any) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to upload resume' 
      });
    } finally {
      setResumeUploading(false);
    }
  };

  const handleResumeDelete = async () => {
    if (!user?.resume) return;

    const confirmed = window.confirm('Are you sure you want to delete your resume?');
    if (!confirmed) return;

    try {
      setLoading(true);
      const response = await profileService.deleteResume();

      if (response.success) {
        // Update user in context
        updateUser({ ...user, resume: undefined });
        setMessage({ type: 'success', text: 'Resume deleted successfully!' });
      }
    } catch (error: any) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to delete resume' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResumeDownload = () => {
    if (user?.resume) {
      profileService.downloadResume(user.resume.filename, user.resume.originalName);
    }
  };

  const clearMessage = () => setMessage(null);

  return (
    <div className="main-content">
      <div className="container">
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h1>Update Profile</h1>

          {message && (
            <div style={{
              padding: '1rem',
              marginBottom: '1rem',
              borderRadius: '4px',
              backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
              color: message.type === 'success' ? '#155724' : '#721c24',
              border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{message.text}</span>
              <button
                onClick={clearMessage}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  padding: '0'
                }}
              >
                ×
              </button>
            </div>
          )}

          {/* Profile Information Form */}
          <div style={{
            backgroundColor: '#f8f9fa',
            padding: '2rem',
            borderRadius: '8px',
            marginBottom: '2rem'
          }}>
            <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>Personal Information</h2>
            
            <form onSubmit={handleProfileUpdate}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Email
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    backgroundColor: '#e9ecef',
                    color: '#6c757d'
                  }}
                />
                <small style={{ color: '#6c757d', fontSize: '0.875rem' }}>
                  Email cannot be changed
                </small>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '1rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="submit"
                  disabled={loading || !formData.name.trim()}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {loading ? 'Updating...' : 'Update Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>

          {/* Resume Section */}
          {user?.userType !== 'admin' && (
            <div style={{
              backgroundColor: '#f8f9fa',
              padding: '2rem',
              borderRadius: '8px'
            }}>
              <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>Resume</h2>

              {user?.resume ? (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem',
                  backgroundColor: 'white',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  marginBottom: '1rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>📄</span>
                    <div>
                      <div style={{ fontWeight: '500' }}>
                        {user.resume.originalName}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#6c757d' }}>
                        Uploaded on {new Date(user.resume.uploadDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={handleResumeDownload}
                      className="btn btn-outline-primary"
                      style={{ padding: '0.5rem 1rem' }}
                    >
                      Download
                    </button>
                    <button
                      onClick={handleResumeDelete}
                      className="btn btn-outline-danger"
                      style={{ padding: '0.5rem 1rem' }}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{
                  padding: '2rem',
                  textAlign: 'center',
                  border: '2px dashed #ddd',
                  borderRadius: '4px',
                  marginBottom: '1rem',
                  color: '#6c757d'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
                  <p>No resume uploaded yet</p>
                  <p style={{ fontSize: '0.875rem' }}>
                    Upload your resume to make it easier for employers to find you
                  </p>
                </div>
              )}

              {resumeError && (
                <div style={{
                  padding: '0.75rem',
                  marginBottom: '1rem',
                  backgroundColor: '#f8d7da',
                  color: '#721c24',
                  border: '1px solid #f5c6cb',
                  borderRadius: '4px',
                  fontSize: '0.875rem'
                }}>
                  {resumeError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'end' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                    {user?.resume ? 'Replace Resume' : 'Upload Resume'}
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleResumeSelect}
                    accept=".pdf,.doc,.docx"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '1rem'
                    }}
                  />
                  <small style={{ color: '#6c757d', fontSize: '0.875rem' }}>
                    Accepted formats: PDF, DOC, DOCX (Max size: 5MB)
                  </small>
                </div>
                <button
                  onClick={handleResumeUpload}
                  disabled={!resumeFile || resumeUploading || !!resumeError}
                  className="btn btn-primary"
                  style={{ minWidth: '120px' }}
                >
                  {resumeUploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UpdateProfile;
