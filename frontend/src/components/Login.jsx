import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { username: 'maria_garcia', role: 'Director of Literacy', district: 'Chicago Public Schools, IL' },
  { username: 'james_wilson', role: 'Curriculum Coordinator', district: 'Naperville CUSD 203, IL' },
  { username: 'aisha_johnson', role: 'Assistant Superintendent', district: 'Houston ISD, TX' },
  { username: 'david_chen', role: 'Literacy Coach Lead', district: 'Irvine USD, CA' },
  { username: 'sarah_miller', role: 'Reading Specialist Supervisor', district: 'Harlan County Schools, KY' },
  { username: 'admin_user', role: 'Platform Administrator', district: 'Admin / Moderator' },
];

const DEMO_PASSWORD = 'testpass123';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(username, password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  const handleDemoSelect = (e) => {
    const selected = e.target.value;
    if (selected) {
      setUsername(selected);
      setPassword(DEMO_PASSWORD);
      setError('');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Sign In</h2>
        <p className="auth-subtitle">Welcome back to the Community for Literacy Leaders</p>

        <div className="demo-login-section">
          <label>Quick Demo Login</label>
          <select onChange={handleDemoSelect} value="" className="demo-select">
            <option value="">-- Select a demo account --</option>
            {DEMO_ACCOUNTS.map((account) => (
              <option key={account.username} value={account.username}>
                {account.username} — {account.role} ({account.district})
              </option>
            ))}
          </select>
        </div>

        <div className="auth-divider"><span>or sign in manually</span></div>

        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="auth-footer">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
