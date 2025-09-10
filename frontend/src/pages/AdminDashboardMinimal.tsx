import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboardMinimal: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    console.log('AdminDashboardMinimal mounted');
    console.log('User data:', user);
    
    if (!user) {
      console.log('No user, redirecting to login');
      navigate('/login');
      return;
    }

    if (user.userType !== 'admin') {
      console.log('Not admin user, redirecting to dashboard');
      navigate('/dashboard');
      return;
    }

    console.log('Admin user confirmed, showing dashboard');
  }, [user, navigate]);

  // If no user, show nothing (will redirect)
  if (!user) {
    return null;
  }

  // If not admin, show nothing (will redirect)
  if (user.userType !== 'admin') {
    return null;
  }

  // Mock data for testing
  const mockStats = {
    totalUsers: 10,
    normalUsers: 6,
    employers: 3,
    bannedUsers: 1,
    totalJobs: 15,
    totalMessages: 25,
    recentUsers: 3
  };

  const mockUsers = [
    {
      _id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      userType: 'normal' as const,
      status: 'active' as const,
      createdAt: '2024-01-15T10:30:00Z'
    },
    {
      _id: '2',
      name: 'Jane Smith',
      email: 'jane@company.com',
      userType: 'employer' as const,
      status: 'active' as const,
      createdAt: '2024-01-10T15:20:00Z'
    },
    {
      _id: '3',
      name: 'Bob Wilson',
      email: 'bob@example.com',
      userType: 'normal' as const,
      status: 'banned' as const,
      createdAt: '2024-01-05T09:15:00Z'
    }
  ];

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const handleBanUser = (userId: string, userName: string) => {
    if (window.confirm(`Ban user ${userName}? (This is a demo - no actual action will be taken)`)) {
      alert('User would be banned (demo mode)');
    }
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (window.confirm(`Delete user ${userName} permanently? (This is a demo - no actual action will be taken)`)) {
      alert('User would be deleted (demo mode)');
    }
  };

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>🎉 Admin Dashboard (Working!)</h1>
          <p>Welcome back, {user.name}!</p>
          <div style={{ 
            backgroundColor: '#d4edda', 
            color: '#155724', 
            padding: '1rem', 
            borderRadius: '4px',
            margin: '1rem 0'
          }}>
            ✅ <strong>Success!</strong> You are now logged in as an admin user. This is a simplified demo version with mock data.
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <h3>{mockStats.totalUsers}</h3>
            <p>Total Users</p>
          </div>
          <div className="stat-card">
            <h3>{mockStats.normalUsers}</h3>
            <p>Job Seekers</p>
          </div>
          <div className="stat-card">
            <h3>{mockStats.employers}</h3>
            <p>Employers</p>
          </div>
          <div className="stat-card">
            <h3>{mockStats.bannedUsers}</h3>
            <p>Banned Users</p>
          </div>
          <div className="stat-card">
            <h3>{mockStats.totalJobs}</h3>
            <p>Total Jobs</p>
          </div>
          <div className="stat-card">
            <h3>{mockStats.totalMessages}</h3>
            <p>Messages</p>
          </div>
          <div className="stat-card">
            <h3>{mockStats.recentUsers}</h3>
            <p>New Users (30d)</p>
          </div>
        </div>

        {/* User Management */}
        <div className="card">
          <h2 style={{ marginBottom: '2rem' }}>User Management (Demo)</h2>

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockUsers.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td style={{ textTransform: 'capitalize' }}>{user.userType}</td>
                    <td>
                      <span 
                        style={{ 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '4px', 
                          fontSize: '0.875rem',
                          backgroundColor: user.status === 'active' ? '#d4edda' : '#f8d7da',
                          color: user.status === 'active' ? '#155724' : '#721c24'
                        }}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {user.status === 'active' ? (
                          <button
                            onClick={() => handleBanUser(user._id, user.name)}
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.25rem 0.5rem',
                              border: '1px solid #ffc107',
                              borderRadius: '4px',
                              backgroundColor: 'transparent',
                              color: '#ffc107',
                              cursor: 'pointer',
                            }}
                          >
                            Ban
                          </button>
                        ) : (
                          <button
                            onClick={() => alert('Unban feature (demo)')}
                            style={{
                              fontSize: '0.75rem',
                              padding: '0.25rem 0.5rem',
                              border: '1px solid #28a745',
                              borderRadius: '4px',
                              backgroundColor: 'transparent',
                              color: '#28a745',
                              cursor: 'pointer',
                            }}
                          >
                            Unban
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteUser(user._id, user.name)}
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.25rem 0.5rem',
                            border: '1px solid #dc3545',
                            borderRadius: '4px',
                            backgroundColor: 'transparent',
                            color: '#dc3545',
                            cursor: 'pointer',
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Debug Info */}
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2>Debug Information</h2>
          <div style={{ 
            backgroundColor: '#f8f9fa', 
            padding: '1rem', 
            borderRadius: '4px',
            fontSize: '0.875rem',
            fontFamily: 'monospace'
          }}>
            <div>Current User: {user.name} ({user.email})</div>
            <div>User Type: {user.userType}</div>
            <div>User Status: {user.status}</div>
            <div>Component: AdminDashboardMinimal</div>
            <div>Status: Working with mock data</div>
          </div>
        </div>

        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          backgroundColor: '#fff3cd',
          color: '#856404',
          borderRadius: '4px'
        }}>
          <strong>Note:</strong> This is a simplified admin dashboard with mock data. 
          The API calls to fetch real admin statistics and user data are currently having issues, 
          so this demo shows what the admin interface should look like when fully functional.
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardMinimal;
