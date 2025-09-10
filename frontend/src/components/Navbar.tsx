import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationIcon from './NotificationIcon';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          JobSphere
        </Link>
        
        <ul className="navbar-nav">
          <li>
            <Link to="/" className="nav-link">Home</Link>
          </li>
          <li>
            <Link to="/browse-jobs" className="nav-link">Browse Jobs</Link>
          </li>
          
          {user ? (
            <>
              <li>
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
              </li>
              {user.userType !== 'admin' && (
                <li>
                  <Link to="/messages" className="nav-link">Messages</Link>
                </li>
              )}
              <li>
                <NotificationIcon />
              </li>
              <li>
                <span className="nav-link">Welcome, {user.name}!</span>
              </li>
              <li>
                <button onClick={handleLogout} className="btn btn-outline">
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className="nav-link">Login</Link>
              </li>
              <li>
                <Link to="/register" className="btn btn-primary">
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
