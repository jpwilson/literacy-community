import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

export default function MemberProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    api.get(`/members/profiles/${id}/`)
      .then((res) => setMember(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    setSending(true);
    try {
      const res = await api.post('/messaging/send/', {
        recipient_id: member.user.id,
        content: messageText,
      });
      setSent(true);
      setMessageText('');
      // Navigate to the conversation
      setTimeout(() => navigate(`/messages/${res.data.conversation}`), 1000);
    } catch {
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="loading">Loading profile...</div>;
  if (!member) return <div className="error">Member not found</div>;

  const user = member.user;
  const district = member.district;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          {(user.first_name?.[0] || 'U')}{(user.last_name?.[0] || '')}
        </div>
        <div>
          <h1>{user.first_name} {user.last_name}</h1>
          <p className="profile-role">{member.role_title}</p>
        </div>
      </div>

      <div className="profile-grid">
        <div className="profile-section">
          <h3>About</h3>
          <p>{member.bio || 'No bio provided.'}</p>
          {member.years_in_education > 0 && (
            <p><strong>Years in Education:</strong> {member.years_in_education}</p>
          )}
          <p><strong>Member since:</strong> {new Date(member.joined_at).toLocaleDateString()}</p>
        </div>

        {district && (
          <div className="profile-section">
            <h3>District</h3>
            <p><strong>{district.name}, {district.state}</strong></p>
            <p>Type: <span className="badge badge-type">{district.district_type}</span></p>
            <p>Size: {district.total_students?.toLocaleString()} students ({district.size_category})</p>
          </div>
        )}

        <div className="profile-section">
          <h3>Literacy Challenges</h3>
          {member.problem_statements && member.problem_statements.length > 0 ? (
            <div className="problem-list">
              {member.problem_statements.map((ps) => (
                <div key={ps.id} className="problem-item">
                  <span className="problem-tag">{ps.title}</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No challenges selected.</p>
          )}
        </div>

        <div className="profile-section">
          <h3>Send a Message</h3>
          {sent ? (
            <p className="success-message">Message sent! Redirecting to conversation...</p>
          ) : (
            <>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={4}
                placeholder="Introduce yourself and explain what you'd like to discuss..."
              />
              <button
                onClick={handleSendMessage}
                className="btn btn-primary"
                disabled={sending || !messageText.trim()}
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
