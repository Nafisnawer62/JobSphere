import React, { useState, useEffect } from 'react';
import { UserSearchResult } from '../types';
import { userService } from '../services/api';

interface UserSearchProps {
  onSelectUser: (user: UserSearchResult, action: 'profile' | 'message') => void;
  isOpen: boolean;
  onClose: () => void;
}

const UserSearch: React.FC<UserSearchProps> = ({ onSelectUser, isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(null);

  // Reset state when component opens/closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setSearchResults([]);
      setError('');
      setSelectedUser(null);
    }
  }, [isOpen]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setError('');
    
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setLoading(true);
      console.log('Searching for users with query:', query.trim()); // Debug log
      const response = await userService.searchUsers(query.trim());
      console.log('Search response:', response); // Debug log
      
      if (response && response.data) {
        setSearchResults(response.data);
      } else {
        console.warn('Invalid response format:', response);
        setSearchResults([]);
        setError('Invalid response from server');
      }
    } catch (error: any) {
      console.error('Search error:', error); // Debug log
      const errorMessage = error.response?.data?.message || error.message || 'Failed to search users';
      setError(`Search failed: ${errorMessage}`);
      setSearchResults([]);
      
      // Additional debugging
      if (error.response) {
        console.error('Error response:', error.response.status, error.response.data);
      } else if (error.request) {
        console.error('Network error:', error.request);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUserClick = (user: UserSearchResult) => {
    setSelectedUser(user);
  };

  const handleAction = (action: 'profile' | 'message') => {
    if (selectedUser) {
      onSelectUser(selectedUser, action);
      onClose();
    }
  };

  if (!isOpen) return null;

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
        padding: '1.5rem',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem'
        }}>
          <h2 style={{ margin: 0, color: '#333' }}>Search Users</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#6c757d',
              padding: '0'
            }}
          >
            ×
          </button>
        </div>

        {/* Search Input */}
        <div style={{ marginBottom: '1rem' }}>
          <input
            type="text"
            placeholder="Search users by name..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '1rem'
            }}
            autoFocus
          />
        </div>

        {/* Search Results */}
        <div style={{ 
          flex: 1, 
          overflowY: 'auto',
          minHeight: '200px',
          border: '1px solid #ddd',
          borderRadius: '4px'
        }}>
          {loading ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem',
              color: '#6c757d'
            }}>
              Searching...
            </div>
          ) : error ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem',
              color: '#dc3545'
            }}>
              {error}
            </div>
          ) : searchQuery.length < 2 ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem',
              color: '#6c757d'
            }}>
              Type at least 2 characters to search
            </div>
          ) : searchResults.length === 0 ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem',
              color: '#6c757d'
            }}>
              No users found
            </div>
          ) : (
            <div>
              {searchResults.map((user) => (
                <div
                  key={user._id}
                  onClick={() => handleUserClick(user)}
                  style={{
                    padding: '1rem',
                    borderBottom: '1px solid #eee',
                    cursor: 'pointer',
                    backgroundColor: selectedUser?._id === user._id ? '#e3f2fd' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedUser?._id !== user._id) {
                      e.currentTarget.style.backgroundColor = '#f5f5f5';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedUser?._id !== user._id) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    backgroundColor: '#007bff',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                    fontWeight: 'bold'
                  }}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                      {user.name}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6c757d', marginBottom: '0.25rem' }}>
                      {user.email}
                    </div>
                    <div style={{
                      display: 'inline-block',
                      padding: '0.125rem 0.5rem',
                      backgroundColor: user.userType === 'employer' ? '#28a745' : '#007bff',
                      color: 'white',
                      borderRadius: '12px',
                      fontSize: '0.75rem'
                    }}>
                      {user.userType === 'employer' ? 'Employer' : 'Job Seeker'}
                    </div>
                  </div>
                  {selectedUser?._id === user._id && (
                    <div style={{ color: '#007bff', fontSize: '1.2rem' }}>✓</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {selectedUser && (
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginTop: '1rem',
            justifyContent: 'center'
          }}>
            <button
              onClick={() => handleAction('profile')}
              className="btn btn-outline-primary"
              style={{ padding: '0.75rem 1.5rem' }}
            >
              👤 Show Profile
            </button>
            <button
              onClick={() => handleAction('message')}
              className="btn btn-primary"
              style={{ padding: '0.75rem 1.5rem' }}
            >
              💬 Send Message
            </button>
          </div>
        )}

        {/* Close Button */}
        <div style={{ 
          textAlign: 'center', 
          marginTop: selectedUser ? '0.5rem' : '1rem' 
        }}>
          <button
            onClick={onClose}
            className="btn btn-secondary"
            style={{ padding: '0.5rem 2rem' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserSearch;
