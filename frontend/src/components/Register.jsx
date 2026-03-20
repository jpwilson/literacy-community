import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import ProblemStatementSelector from './ProblemStatementSelector';

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    district_id: '',
    role_title: '',
    bio: '',
    problem_statement_ids: [],
  });
  const [districts, setDistricts] = useState([]);
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/districts/?page_size=100').then((res) => {
      setDistricts(res.data.results || res.data);
    }).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleProblemsChange = (ids) => {
    setForm({ ...form, problem_statement_ids: ids });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const data = {
      ...form,
      district_id: form.district_id ? parseInt(form.district_id) : null,
    };
    const result = await register(data);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <h2>Join the Community</h2>
        <p className="auth-subtitle">Connect with literacy leaders across the nation</p>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input name="first_name" value={form.first_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input name="last_name" value={form.last_name} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Username</label>
              <input name="username" value={form.username} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={8} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>District</label>
              <select name="district_id" value={form.district_id} onChange={handleChange}>
                <option value="">-- Select District --</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}, {d.state}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Role / Title</label>
              <input name="role_title" value={form.role_title} onChange={handleChange} placeholder="e.g., Director of Literacy" />
            </div>
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} placeholder="Tell us about your work in literacy..." />
          </div>
          <div className="form-group">
            <label>Select Your Literacy Challenges</label>
            <ProblemStatementSelector selected={form.problem_statement_ids} onChange={handleProblemsChange} />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p className="auth-footer">
          Already a member? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
