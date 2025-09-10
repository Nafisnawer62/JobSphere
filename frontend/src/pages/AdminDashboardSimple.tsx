import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboardSimple: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log('[ADMIN DEBUG]', message);
  };

  useEffect(() => {
    addLog('AdminDashboard component mounted');
    addLog(`User data: ${JSON.stringify(user, null, 2)}`);

    if (!user) {
      addLog('No user found - redirecting to login');
      navigate('/login');
      return;
    }

    if (user.userType !== 'admin') {
      addLog(`User type is ${user.userType}, not admin - redirecting to dashboard`);
      navigate('/dashboard');
      return;
    }

    addLog('User is admin - should show admin dashboard');
  }, [user, navigate]);

  const testApiCall = async () => {
    addLog('Testing API call...');
    try {
      const token = localStorage.getItem('token');
      addLog(`Token exists: ${!!token}`);
      
      const response = await fetch('http://localhost:5000/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      addLog(`API Response status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        addLog(`API Response data: ${JSON.stringify(data)}`);
      } else {
        const errorText = await response.text();
        addLog(`API Error response: ${errorText}`);
      }
    } catch (error: any) {
      addLog(`API Error: ${error.message}`);
    }
  };

  return (
    <div className="main-content">
      <div className="container">
        <h1>Admin Dashboard - Debug Mode</h1>
        
        <div style={{ marginBottom: '2rem' }}>
          <h2>Current User:</h2>
          <pre style={{ 
            backgroundColor: '#f5f5f5', 
            padding: '1rem', 
            borderRadius: '4px',
            fontSize: '12px'
          }}>
            {JSON.stringify(user, null, 2)}
          </pre>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <button 
            onClick={testApiCall}
            className="btn btn-primary"
          >
            Test Admin API Call
          </button>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h2>Debug Logs:</h2>
          <div style={{ 
            backgroundColor: '#f8f9fa', 
            padding: '1rem', 
            borderRadius: '4px',
            maxHeight: '400px',
            overflowY: 'auto',
            fontSize: '12px',
            fontFamily: 'monospace'
          }}>
            {logs.map((log, index) => (
              <div key={index} style={{ marginBottom: '4px' }}>
                {log}
              </div>
            ))}
          </div>
        </div>

        {user?.userType === 'admin' && (
          <div style={{ 
            backgroundColor: '#d4edda', 
            color: '#155724', 
            padding: '1rem', 
            borderRadius: '4px',
            marginTop: '2rem'
          }}>
            <strong>✅ Success!</strong> You are logged in as an admin user!
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardSimple;
