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
    <div className="min-h-screen bg-neo-bg py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="neo-card relative">
          <div className="absolute -top-5 -right-5 bg-neo-pink px-5 py-2 border-3 border-neo-black font-headline font-black text-white uppercase text-sm rotate-3">
            Join Us
          </div>

          <h2 className="font-headline font-black text-3xl uppercase mb-2 mt-2">Join the Community</h2>
          <p className="text-neo-muted mb-6 font-body">Connect with literacy leaders across the nation</p>

          {error && (
            <div className="bg-neo-error-bg text-white border-3 border-neo-black p-3 mb-4 font-headline font-bold text-sm neo-shadow-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-headline font-bold text-xs uppercase mb-2">First Name</label>
                <input name="first_name" value={form.first_name} onChange={handleChange} required className="neo-input" />
              </div>
              <div>
                <label className="block font-headline font-bold text-xs uppercase mb-2">Last Name</label>
                <input name="last_name" value={form.last_name} onChange={handleChange} required className="neo-input" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-headline font-bold text-xs uppercase mb-2">Username</label>
                <input name="username" value={form.username} onChange={handleChange} required className="neo-input" />
              </div>
              <div>
                <label className="block font-headline font-bold text-xs uppercase mb-2">Email</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required className="neo-input" />
              </div>
            </div>

            <div>
              <label className="block font-headline font-bold text-xs uppercase mb-2">Password</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={8} className="neo-input" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-headline font-bold text-xs uppercase mb-2">District</label>
                <select name="district_id" value={form.district_id} onChange={handleChange} className="neo-input">
                  <option value="">-- Select District --</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}, {d.state}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-headline font-bold text-xs uppercase mb-2">Role / Title</label>
                <input name="role_title" value={form.role_title} onChange={handleChange} placeholder="e.g., Director of Literacy" className="neo-input" />
              </div>
            </div>

            <div>
              <label className="block font-headline font-bold text-xs uppercase mb-2">Bio</label>
              <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} placeholder="Tell us about your work in literacy..." className="neo-input" />
            </div>

            <div>
              <label className="block font-headline font-bold text-xs uppercase mb-2">Select Your Literacy Challenges</label>
              <ProblemStatementSelector selected={form.problem_statement_ids} onChange={handleProblemsChange} />
            </div>

            <button type="submit" className="neo-btn neo-btn-primary w-full justify-center text-lg py-3" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center mt-6 font-body text-neo-muted">
            Already a member?{' '}
            <Link to="/login" className="text-neo-pink font-bold underline decoration-4 hover:bg-neo-pink-light">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
