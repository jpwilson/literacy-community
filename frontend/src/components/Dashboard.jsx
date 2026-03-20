import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import MatchResults from './MatchResults';

export default function Dashboard() {
  const { profile, user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/matching/')
      .then((res) => setMatches(res.data.results || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 md:pb-8">
      {/* Header */}
      <div className="mb-10">
        <div className="inline-block bg-neo-pink text-white px-4 py-1 font-headline font-bold text-sm border-2 border-neo-black mb-3">
          DASHBOARD
        </div>
        <h1 className="text-4xl md:text-6xl font-black font-headline tracking-tighter leading-none uppercase">
          Welcome, <span className="text-neo-pink-dark">{user?.first_name || 'Leader'}</span>!
        </h1>
        {profile?.district && (
          <p className="text-lg text-neo-muted mt-2 border-l-8 border-neo-yellow pl-4 italic">
            {profile.role_title} at {profile.district.name}, {profile.district.state}
          </p>
        )}
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="neo-card relative">
          <div className="absolute -top-4 -right-4 bg-neo-cyan px-4 py-1 border-2 border-neo-black font-headline font-black uppercase text-xs rotate-3">
            Profile
          </div>
          <h3 className="font-headline font-black text-xl uppercase mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined">person</span>
            Your Profile
          </h3>
          {profile ? (
            <div className="space-y-3">
              <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-yellow transition-colors">
                <span className="font-headline font-bold uppercase text-sm">District</span>
                <span className="font-headline font-black">{profile.district?.name || 'Not set'}</span>
              </div>
              <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-cyan transition-colors">
                <span className="font-headline font-bold uppercase text-sm">Role</span>
                <span className="font-headline font-black">{profile.role_title || 'Not set'}</span>
              </div>
              <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-pink-light transition-colors">
                <span className="font-headline font-bold uppercase text-sm">Challenges</span>
                <span className="font-headline font-black">{profile.problem_statements?.length || 0} selected</span>
              </div>
            </div>
          ) : (
            <p className="font-body text-neo-muted">Complete your profile to start connecting with other literacy leaders.</p>
          )}
        </div>

        <div className="neo-card">
          <h3 className="font-headline font-black text-xl uppercase mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined">bolt</span>
            Quick Actions
          </h3>
          <div className="flex flex-wrap gap-4">
            <Link to="/search" className="neo-btn neo-btn-primary no-underline">
              <span className="material-symbols-outlined">person_search</span>
              Find Members
            </Link>
            <Link to="/messages" className="neo-btn neo-btn-cyan no-underline">
              <span className="material-symbols-outlined">chat</span>
              Messages
            </Link>
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            <div className="neo-sticker bg-neo-yellow rotate-1">Data-Driven</div>
            <div className="neo-sticker bg-neo-cyan -rotate-2">Peer Matching</div>
            <div className="neo-sticker bg-neo-pink-light rotate-1">Collaborate</div>
          </div>
        </div>
      </div>

      {/* Top Matches */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-headline font-black text-3xl uppercase flex items-center gap-2">
              <span className="material-symbols-outlined text-3xl">group</span>
              Top Matches
            </h2>
            <p className="text-neo-muted text-sm mt-1">Members with similar demographics and shared literacy challenges</p>
          </div>
        </div>
        {loading ? (
          <div className="neo-card text-center">
            <p className="font-headline font-bold uppercase animate-pulse">Finding your matches...</p>
          </div>
        ) : matches.length > 0 ? (
          <>
            <MatchResults results={matches.slice(0, 6)} />
            {matches.length > 6 && (
              <div className="mt-6 text-center">
                <Link to="/search" className="neo-btn neo-btn-primary no-underline">
                  View All Matches
                </Link>
              </div>
            )}
          </>
        ) : (
          <div className="neo-card text-center">
            <p className="font-headline font-bold uppercase">No matches found yet.</p>
            <p className="text-neo-muted mt-2">Make sure your profile and problem statements are set up.</p>
          </div>
        )}
      </section>
    </div>
  );
}
