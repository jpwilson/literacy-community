import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">Community for Literacy Leaders</Link>
      </div>
      {token && (
        <div className="navbar-links">
          <Link to="/">Dashboard</Link>
          <Link to="/search">Find Members</Link>
          <Link to="/messages">Messages</Link>
          <Link to="/admin">Admin</Link>
          <span className="navbar-user">
            {user?.first_name || user?.username}
          </span>
          <button onClick={handleLogout} className="btn btn-sm">Logout</button>
        </div>
      )}
      {!token && (
        <div className="navbar-links">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      )}
    </nav>
  );
}
