import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import MemberCard from './MemberCard';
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
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user?.first_name || 'Leader'}!</h1>
        {profile?.district && (
          <p className="dashboard-subtitle">
            {profile.role_title} at {profile.district.name}, {profile.district.state}
          </p>
        )}
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Your Profile</h3>
          {profile ? (
            <>
              <p><strong>District:</strong> {profile.district?.name || 'Not set'}</p>
              <p><strong>Role:</strong> {profile.role_title || 'Not set'}</p>
              <p><strong>Challenges:</strong> {profile.problem_statements?.length || 0} selected</p>
            </>
          ) : (
            <p>Complete your profile to start connecting with other literacy leaders.</p>
          )}
        </div>

        <div className="dashboard-card">
          <h3>Quick Links</h3>
          <div className="quick-links">
            <Link to="/search" className="btn btn-outline">Find Members</Link>
            <Link to="/messages" className="btn btn-outline">Messages</Link>
          </div>
        </div>
      </div>

      <section className="dashboard-section">
        <h2>Your Top Matches</h2>
        <p className="section-subtitle">
          Members with similar demographics and shared literacy challenges
        </p>
        {loading ? (
          <p>Finding your matches...</p>
        ) : matches.length > 0 ? (
          <MatchResults results={matches.slice(0, 6)} />
        ) : (
          <p>No matches found yet. Make sure your profile and problem statements are set up.</p>
        )}
        {matches.length > 6 && (
          <Link to="/search" className="btn btn-outline" style={{ marginTop: '1rem' }}>
            View All Matches
          </Link>
        )}
      </section>
    </div>
  );
}
