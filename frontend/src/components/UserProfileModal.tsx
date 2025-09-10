import React from 'react';
import { UserSearchResult } from '../types';
import { profileService } from '../services/api';

interface UserProfileModalProps {
  user: UserSearchResult;
  isOpen: boolean;
  onClose: () => void;
  onSendMessage: (userId: string) => void;
}

const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user,
  isOpen,
  onClose,
  onSendMessage
}) => {
  if (!isOpen) return null;

  const handleDownloadResume = () => {
    if (user.resume) {
      // Handle demo users
      if (user._id.startsWith('demo-')) {
        alert('This is a demo user. Resume download is not available for demo users.');
        return;
      }
      profileService.downloadResume(user.resume.filename, user.resume.originalName);
    }
  };

  const handleSendMessage = () => {
    onSendMessage(user._id);
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '2rem',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: '#6c757d',
            padding: '0',
            width: '30px',
            height: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Close"
        >
          ×
        </button>

        {/* Profile Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '2rem',
          paddingRight: '2rem'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: '#007bff',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            fontWeight: 'bold',
            margin: '0 auto 1rem'
          }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 style={{ margin: '0 0 0.5rem', color: '#333' }}>
            {user.name}
          </h2>
          <div style={{
            display: 'inline-block',
            padding: '0.25rem 0.75rem',
            backgroundColor: user.userType === 'employer' ? '#28a745' : '#007bff',
            color: 'white',
            borderRadius: '20px',
            fontSize: '0.875rem',
            fontWeight: '500'
          }}>
            {user.userType === 'employer' ? 'Employer' : 'Job Seeker'}
          </div>
        </div>

        {/* Profile Information */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            display: 'grid',
            gap: '1rem',
            gridTemplateColumns: '120px 1fr',
            alignItems: 'start'
          }}>
            <div style={{ fontWeight: '600', color: '#495057' }}>Email:</div>
            <div style={{ color: '#6c757d' }}>{user.email}</div>

            {user.phone && (
              <>
                <div style={{ fontWeight: '600', color: '#495057' }}>Phone:</div>
                <div style={{ color: '#6c757d' }}>{user.phone}</div>
              </>
            )}

            <div style={{ fontWeight: '600', color: '#495057' }}>User Type:</div>
            <div style={{ color: '#6c757d' }}>
              {user.userType === 'employer' ? 'Employer' : 'Job Seeker'}
            </div>
          </div>
        </div>

        {/* Resume Section */}
        {user.resume && (
          <div style={{
            marginBottom: '2rem',
            padding: '1rem',
            backgroundColor: '#f8f9fa',
            borderRadius: '6px',
            border: '1px solid #dee2e6'
          }}>
            <h3 style={{ 
              margin: '0 0 1rem', 
              fontSize: '1.1rem', 
              color: '#495057',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              📄 Resume
            </h3>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem',
              backgroundColor: 'white',
              border: '1px solid #dee2e6',
              borderRadius: '4px'
            }}>
              <div>
                <div style={{ fontWeight: '500', color: '#495057' }}>
                  {user.resume.originalName}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6c757d' }}>
                  Uploaded on {new Date(user.resume.uploadDate).toLocaleDateString()}
                </div>
              </div>
              <button
                onClick={handleDownloadResume}
                className="btn btn-outline-primary"
                style={{ 
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem'
                }}
              >
                Download
              </button>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center'
        }}>
          <button
            onClick={handleSendMessage}
            className="btn btn-primary"
            style={{
              padding: '0.75rem 2rem',
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            💬 Send Message
          </button>
          <button
            onClick={onClose}
            className="btn btn-secondary"
            style={{
              padding: '0.75rem 2rem',
              fontSize: '1rem'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfileModal;
