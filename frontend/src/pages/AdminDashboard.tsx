import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/api';
import { AdminStats, AdminUser } from '../types';

const AdminDashboard: React.FC = () => {
  console.log('AdminDashboard component rendering...'); // Debug
  const { user } = useAuth();
  const navigate = useNavigate();
  console.log('Current user in AdminDashboard:', user); // Debug
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    totalUsers: 0,
  });
  const [filters, setFilters] = useState({
    userType: '',
    status: '',
    search: '',
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.userType !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchStats();
    fetchUsers();
  }, [user, navigate]);

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, filters]);

  const fetchStats = async () => {
    try {
      console.log('Fetching stats...'); // Debug
      const response = await adminService.getStats();
      console.log('Stats response:', response); // Debug
      setStats(response.data);
    } catch (error: any) {
      console.error('Error fetching stats:', error);
      // Show error to user
      if (error.response?.status === 403) {
        alert('Access denied. You need admin privileges.');
        navigate('/dashboard');
      } else {
        console.error('Failed to load admin statistics');
        // Set empty stats to prevent infinite loading
        setStats({
          totalUsers: 0,
          normalUsers: 0,
          employers: 0,
          bannedUsers: 0,
          totalJobs: 0,
          totalMessages: 0,
          recentUsers: 0
        });
      }
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminService.getUsers({
        page: pagination.page,
        limit: pagination.limit,
        userType: filters.userType || undefined,
        status: filters.status || undefined,
        search: filters.search || undefined,
      });
      setUsers(response.data.users);
      setPagination(prev => ({
        ...prev,
        totalPages: response.data.pagination.totalPages,
        totalUsers: response.data.pagination.totalUsers,
      }));
    } catch (error: any) {
      console.error('Error fetching users:', error);
      if (error.response?.status === 403) {
        alert('Access denied. You need admin privileges.');
        navigate('/dashboard');
      } else {
        console.error('Failed to load users');
        setUsers([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBanUser = async (userId: string, userName: string) => {
    if (!window.confirm(`Are you sure you want to ban ${userName}?`)) {
      return;
    }

    try {
      await adminService.banUser(userId);
      alert('User banned successfully');
      fetchUsers();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to ban user');
    }
  };

  const handleUnbanUser = async (userId: string, userName: string) => {
    if (!window.confirm(`Are you sure you want to unban ${userName}?`)) {
      return;
    }

    try {
      await adminService.unbanUser(userId);
      alert('User unbanned successfully');
      fetchUsers();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to unban user');
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete ${userName}? This action cannot be undone.`)) {
      return;
    }

    const confirmText = prompt('Type "DELETE" to confirm permanent deletion:');
    if (confirmText !== 'DELETE') {
      alert('Deletion cancelled');
      return;
    }

    try {
      await adminService.deleteUser(userId);
      alert('User deleted successfully');
      fetchUsers();
      fetchStats(); // Refresh stats after deletion
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  // Show loading only initially when nothing has loaded yet
  if (stats === null && loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p style={{ textAlign: 'center', marginTop: '1rem' }}>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Welcome back, {user?.name}!</p>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
            <div className="stat-card">
              <h3>{stats.normalUsers}</h3>
              <p>Job Seekers</p>
            </div>
            <div className="stat-card">
              <h3>{stats.employers}</h3>
              <p>Employers</p>
            </div>
            <div className="stat-card">
              <h3>{stats.bannedUsers}</h3>
              <p>Banned Users</p>
            </div>
            <div className="stat-card">
              <h3>{stats.totalJobs}</h3>
              <p>Total Jobs</p>
            </div>
            <div className="stat-card">
              <h3>{stats.totalMessages}</h3>
              <p>Messages</p>
            </div>
            <div className="stat-card">
              <h3>{stats.recentUsers}</h3>
              <p>New Users (30d)</p>
            </div>
          </div>
        )}

        {/* User Management */}
        <div className="card">
          <h2 style={{ marginBottom: '2rem' }}>User Management</h2>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={filters.search}
              onChange={handleSearchChange}
              style={{ 
                padding: '0.5rem', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                minWidth: '200px'
              }}
            />
            <select
              value={filters.userType}
              onChange={(e) => handleFilterChange('userType', e.target.value)}
              style={{ padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
            >
              <option value="">All User Types</option>
              <option value="normal">Job Seekers</option>
              <option value="employer">Employers</option>
            </select>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              style={{ padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="banned">Banned</option>
            </select>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="spinner"></div>
            </div>
          ) : users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
              <p>No users found</p>
            </div>
          ) : (
            <>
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
                    {users.map((user) => (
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
                                title="Ban User"
                              >
                                Ban
                              </button>
                            ) : (
                              <button
                                onClick={() => handleUnbanUser(user._id, user.name)}
                                style={{
                                  fontSize: '0.75rem',
                                  padding: '0.25rem 0.5rem',
                                  border: '1px solid #28a745',
                                  borderRadius: '4px',
                                  backgroundColor: 'transparent',
                                  color: '#28a745',
                                  cursor: 'pointer',
                                }}
                                title="Unban User"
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
                              title="Delete User Permanently"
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

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  gap: '0.5rem', 
                  marginTop: '2rem' 
                }}>
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    style={{
                      padding: '0.5rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: pagination.page <= 1 ? '#f8f9fa' : '#fff',
                      cursor: pagination.page <= 1 ? 'not-allowed' : 'pointer',
                    }}
                  >
                    Previous
                  </button>
                  <span style={{ 
                    padding: '0.5rem 1rem', 
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    backgroundColor: '#f8f9fa'
                  }}>
                    {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    style={{
                      padding: '0.5rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: pagination.page >= pagination.totalPages ? '#f8f9fa' : '#fff',
                      cursor: pagination.page >= pagination.totalPages ? 'not-allowed' : 'pointer',
                    }}
                  >
                    Next
                  </button>
                </div>
              )}

              <div style={{ textAlign: 'center', marginTop: '1rem', color: '#666', fontSize: '0.875rem' }}>
                Showing {users.length} of {pagination.totalUsers} users
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
