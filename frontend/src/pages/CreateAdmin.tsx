import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CreateAdmin: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const createAdminUser = async () => {
    setLoading(true);
    setMessage('');

    try {
      await register({
        name: 'Admin User',
        email: 'admin@jobsphere.com',
        password: 'admin123',
        confirmPassword: 'admin123',
        userType: 'admin'
      });
      
      setMessage('✅ Admin user created successfully! Redirecting to dashboard...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error: any) {
      setMessage(`❌ Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="container" style={{ maxWidth: '600px', margin: '2rem auto' }}>
        <h1>Create Admin User</h1>
        
        <div style={{ 
          backgroundColor: '#f8f9fa', 
          padding: '2rem', 
          borderRadius: '8px',
          marginBottom: '2rem'
        }}>
          <h2>Admin Credentials</h2>
          <p><strong>Email:</strong> admin@jobsphere.com</p>
          <p><strong>Password:</strong> admin123</p>
          <p><strong>User Type:</strong> Admin</p>
        </div>

        <button
          onClick={createAdminUser}
          disabled={loading}
          className="btn btn-primary"
          style={{ width: '100%', padding: '1rem' }}
        >
          {loading ? 'Creating Admin User...' : 'Create Admin User'}
        </button>

        {message && (
          <div style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            borderRadius: '4px',
            backgroundColor: message.includes('✅') ? '#d4edda' : '#f8d7da',
            color: message.includes('✅') ? '#155724' : '#721c24'
          }}>
            {message}
          </div>
        )}

        <div style={{ 
          marginTop: '2rem', 
          padding: '1rem', 
          backgroundColor: '#e3f2fd',
          borderRadius: '4px'
        }}>
          <h3>Instructions:</h3>
          <ol>
            <li>Click "Create Admin User" button above</li>
            <li>Wait for success message</li>
            <li>You'll be redirected to dashboard automatically</li>
            <li>You should see the debug admin dashboard</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default CreateAdmin;
