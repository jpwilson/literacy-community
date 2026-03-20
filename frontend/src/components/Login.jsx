import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import des1 from '../des1.png';
import read1 from '../read1.png';

const DEMO_ACCOUNTS = [
  { username: 'maria_garcia', role: 'Director of Literacy', district: 'Chicago Public Schools' },
  { username: 'patricia_williams', role: 'Dir. Early Childhood Literacy', district: 'Miami-Dade' },
  { username: 'joshua_king', role: 'Indigenous Literacy Coord.', district: 'Pine Ridge SD' },
  { username: 'linda_martinez', role: 'Bilingual Literacy Coord.', district: 'Houston ISD' },
  { username: 'stephanie_wright', role: 'Rural Literacy Outreach Dir.', district: 'Appalachian SD' },
  { username: 'elizabeth_white', role: 'Literacy Curriculum Designer', district: 'Boston PS' },
  { username: 'admin_user', role: 'Platform Admin', district: 'Moderator' },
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
    <div className="min-h-screen bg-neo-bg">
      {/* Hero section */}
      <div className="max-w-6xl mx-auto px-4 pt-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-12">
          <div className="space-y-6">
            <div className="inline-block bg-neo-pink text-white px-4 py-1 font-headline font-bold text-sm border-2 border-neo-black">
              COMMUNITY PLATFORM
            </div>
            <h1 className="text-5xl md:text-7xl font-black font-headline tracking-tighter leading-none uppercase">
              Literacy<br /><span className="text-neo-pink-dark">Leaders</span>
            </h1>
            <p className="text-xl font-body border-l-8 border-neo-yellow pl-4 py-2 italic max-w-lg">
              "Connecting literacy leaders and school district administrators through shared challenges and data-driven collaboration."
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="neo-sticker bg-neo-yellow rotate-1">Data-Driven</div>
              <div className="neo-sticker bg-neo-cyan -rotate-2">Peer Matching</div>
              <div className="neo-sticker bg-neo-pink-light rotate-1">Community</div>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="absolute -top-3 -left-3 w-full h-full bg-neo-pink-light border-4 border-neo-black z-0"></div>
            <img
              src={read1}
              alt="Children reading together"
              className="relative z-10 w-full h-80 object-cover border-4 border-neo-black neo-shadow"
            />
            <div className="absolute -bottom-5 -right-5 bg-neo-cyan border-3 border-neo-black px-4 py-2 z-20 font-headline font-black uppercase text-sm neo-shadow-sm">
              Join the Mission
            </div>
          </div>
        </div>

        {/* Login card */}
        <div className="max-w-md mx-auto">
          <div className="neo-card relative">
            <div className="absolute -top-5 -right-5 bg-neo-yellow px-5 py-2 border-3 border-neo-black font-headline font-black text-neo-black uppercase text-sm rotate-3">
              Sign In
            </div>

            <h2 className="font-headline font-black text-3xl uppercase mb-2 mt-2">Welcome Back</h2>
            <p className="text-neo-muted mb-6 font-body">Connect with literacy leaders nationwide</p>

            {/* Demo login */}
            <div className="mb-6">
              <label className="block font-headline font-bold text-sm uppercase mb-2">Quick Demo Login</label>
              <select
                onChange={handleDemoSelect}
                value=""
                className="neo-input bg-neo-cyan cursor-pointer font-headline font-bold text-sm"
              >
                <option value="">-- Select a demo account --</option>
                {DEMO_ACCOUNTS.map((account) => (
                  <option key={account.username} value={account.username}>
                    {account.username} — {account.role} ({account.district})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4 mb-6 text-neo-muted text-sm">
              <div className="flex-1 h-[3px] bg-neo-black"></div>
              <span className="font-headline font-bold uppercase">Or</span>
              <div className="flex-1 h-[3px] bg-neo-black"></div>
            </div>

            {error && (
              <div className="bg-neo-error-bg text-white border-3 border-neo-black p-3 mb-4 font-headline font-bold text-sm neo-shadow-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-headline font-bold text-sm uppercase mb-2">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="neo-input"
                />
              </div>
              <div>
                <label className="block font-headline font-bold text-sm uppercase mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="neo-input"
                />
              </div>
              <button type="submit" className="neo-btn neo-btn-primary w-full justify-center text-lg py-3" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="text-center mt-6 font-body text-neo-muted">
              New here?{' '}
              <Link to="/register" className="text-neo-pink font-bold underline decoration-4 hover:bg-neo-pink-light">
                Create an account
              </Link>
            </p>
          </div>
        </div>

        {/* Bottom image on mobile */}
        <div className="md:hidden mt-8 relative">
          <div className="absolute -top-3 -left-3 w-full h-full bg-neo-yellow border-4 border-neo-black z-0"></div>
          <img
            src={des1}
            alt="Reading to children"
            className="relative z-10 w-full h-64 object-cover border-4 border-neo-black"
          />
        </div>
      </div>
    </div>
  );
}
