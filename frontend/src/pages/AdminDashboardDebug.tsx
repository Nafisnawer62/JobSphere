import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/api';
import { AdminStats, AdminUser } from '../types';

const AdminDashboardDebug: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  const [error, setError] = useState<string>('');

  const addDebug = (message: string) => {
    console.log('[DEBUG]', message);
    setDebugInfo(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  useEffect(() => {
    addDebug('Component mounted');
    addDebug(`User: ${JSON.stringify(user)}`);
    
    if (!user) {
      addDebug('No user found, redirecting to login');
      navigate('/login');
      return;
    }
    
    if (user.userType !== 'admin') {
      addDebug(`User type is ${user.userType}, not admin. Redirecting...`);
      navigate('/dashboard');
      return;
    }

    addDebug('User is admin, attempting to fetch data');
    testApiCalls();
  }, [user, navigate]);

  const testApiCalls = async () => {
    try {
      addDebug('Testing admin stats API call...');
      const statsResponse = await adminService.getStats();
      addDebug(`Stats API response: ${JSON.stringify(statsResponse)}`);
    } catch (error: any) {
      addDebug(`Stats API error: ${error.message}`);
      addDebug(`Error details: ${JSON.stringify(error.response?.data || error)}`);
      setError(`Stats API failed: ${error.message}`);
    }

    try {
      addDebug('Testing admin users API call...');
      const usersResponse = await adminService.getUsers({ page: 1, limit: 10 });
      addDebug(`Users API response: ${JSON.stringify(usersResponse)}`);
    } catch (error: any) {
      addDebug(`Users API error: ${error.message}`);
      addDebug(`Error details: ${JSON.stringify(error.response?.data || error)}`);
      setError(prev => prev + ` | Users API failed: ${error.message}`);
    }
  };

  return (
    <div className="main-content">
      <div className="container">
        <h1>Admin Dashboard Debug</h1>
        
        <div style={{ margin: '2rem 0' }}>
          <h2>User Info:</h2>
          <pre style={{ backgroundColor: '#f5f5f5', padding: '1rem', borderRadius: '4px' }}>
            {JSON.stringify(user, null, 2)}
          </pre>
        </div>

        {error && (
          <div style={{ 
            backgroundColor: '#f8d7da', 
            color: '#721c24', 
            padding: '1rem', 
            borderRadius: '4px',
            marginBottom: '2rem'
          }}>
            <strong>Errors:</strong> {error}
          </div>
        )}

        <div style={{ margin: '2rem 0' }}>
          <h2>Debug Log:</h2>
          <div style={{ 
            backgroundColor: '#f8f9fa', 
            padding: '1rem', 
            borderRadius: '4px',
            maxHeight: '300px',
            overflowY: 'auto'
          }}>
            {debugInfo.map((info, index) => (
              <div key={index} style={{ marginBottom: '0.5rem', fontFamily: 'monospace' }}>
                {info}
              </div>
            ))}
          </div>
        </div>

        <div style={{ margin: '2rem 0' }}>
          <button 
            onClick={testApiCalls}
            className="btn btn-primary"
          >
            Test API Calls Again
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardDebug;
