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
      setTimeout(() => navigate(`/messages/${res.data.conversation}`), 1000);
    } catch {
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="neo-card text-center animate-pulse">
        <p className="font-headline font-bold uppercase">Loading profile...</p>
      </div>
    </div>
  );
  if (!member) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-neo-error-bg text-white border-3 border-neo-black p-4 neo-shadow font-headline font-bold">Member not found</div>
    </div>
  );

  const user = member.user;
  const district = member.district;
  const initials = `${user.first_name?.[0] || 'U'}${user.last_name?.[0] || ''}`;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 md:pb-8">
      {/* Profile Hero */}
      <div className="flex flex-col md:flex-row gap-8 items-start mb-12">
        {/* Avatar */}
        <div className="relative">
          <div className="absolute -top-3 -left-3 w-full h-full bg-neo-pink-light border-4 border-neo-black z-0"></div>
          {member.avatar_url ? (
            <img src={member.avatar_url} alt={`${user.first_name} ${user.last_name}`} className="relative z-10 w-40 h-40 object-cover border-4 border-neo-black neo-shadow" />
          ) : (
            <div className="relative z-10 w-40 h-40 bg-neo-pink text-white flex items-center justify-center font-headline font-black text-5xl border-4 border-neo-black neo-shadow">
              {initials}
            </div>
          )}
          {member.years_in_education > 0 && (
            <div className="absolute -bottom-4 -right-4 bg-neo-cyan border-3 border-neo-black px-3 py-1 z-20 font-headline font-black uppercase text-xs neo-shadow-sm">
              {member.years_in_education}+ Yrs
            </div>
          )}
        </div>

        {/* Name & Info */}
        <div className="flex-1 space-y-3">
          <div className="inline-block bg-neo-pink text-white px-4 py-1 font-headline font-bold text-sm border-2 border-neo-black">
            {member.role_title || 'MEMBER'}
          </div>
          <h1 className="text-4xl md:text-6xl font-black font-headline tracking-tighter leading-none uppercase">
            {user.first_name}<br /><span className="text-neo-pink-dark">{user.last_name}</span>
          </h1>
          {member.bio && (
            <p className="text-lg font-body max-w-xl border-l-8 border-neo-yellow pl-4 py-2 italic">
              "{member.bio}"
            </p>
          )}
          <button
            onClick={() => document.getElementById('send-message')?.scrollIntoView({ behavior: 'smooth' })}
            className="neo-btn neo-btn-secondary text-lg py-3 mt-4"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
            Send Message
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left: Stats */}
        <div className="md:col-span-5 space-y-6">
          {district && (
            <div className="neo-card">
              <h3 className="font-headline font-black text-2xl uppercase mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined">analytics</span>
                District Stats
              </h3>
              <div className="space-y-3">
                <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-yellow transition-colors">
                  <span className="font-headline font-bold uppercase text-sm">District</span>
                  <span className="font-headline font-black text-right">{district.name}</span>
                </div>
                <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-cyan transition-colors">
                  <span className="font-headline font-bold uppercase text-sm">State</span>
                  <span className="font-headline font-black">{district.state}</span>
                </div>
                <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-pink-light transition-colors">
                  <span className="font-headline font-bold uppercase text-sm">Type</span>
                  <span className="neo-badge bg-neo-cyan">{district.district_type}</span>
                </div>
                <div className="bg-neo-bg border-3 border-neo-black p-3 flex justify-between items-center hover:bg-neo-yellow transition-colors">
                  <span className="font-headline font-bold uppercase text-sm">Students</span>
                  <span className="font-headline font-black">{district.total_students?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Sticker decorations */}
          <div className="flex flex-wrap gap-3">
            <div className="neo-sticker bg-white rotate-2">
              Member since {new Date(member.joined_at).toLocaleDateString()}
            </div>
            {member.years_in_education > 0 && (
              <div className="neo-sticker bg-neo-yellow -rotate-2">{member.years_in_education}+ Years Exp</div>
            )}
            {district && (
              <div className="neo-sticker bg-neo-cyan rotate-1">{district.size_category}</div>
            )}
          </div>
        </div>

        {/* Right: Problem Statements + Message */}
        <div className="md:col-span-7 space-y-8">
          {/* Problem Statements */}
          <div className="neo-card relative">
            <div className="absolute -top-4 -right-4 bg-neo-pink px-5 py-1 border-3 border-neo-black font-headline font-black text-white uppercase text-sm rotate-6">
              Mission
            </div>
            <h3 className="font-headline font-black text-2xl uppercase mb-6 border-b-4 border-neo-black pb-3">
              Literacy Challenges
            </h3>
            {member.problem_statements && member.problem_statements.length > 0 ? (
              <div className="space-y-4">
                {member.problem_statements.map((ps) => (
                  <div key={ps.id} className="flex items-start gap-3 group">
                    <div className="w-6 h-6 min-w-[24px] bg-neo-cyan border-3 border-neo-black flex items-center justify-center font-black text-sm mt-1">
                      ✓
                    </div>
                    <div>
                      <p className="font-headline font-bold text-base uppercase leading-tight group-hover:bg-neo-yellow transition-colors inline">
                        {ps.title}
                      </p>
                      {ps.description && (
                        <p className="text-neo-muted text-sm mt-1">{ps.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-neo-muted font-body">No challenges selected.</p>
            )}
          </div>

          {/* Send Message */}
          <div id="send-message" className="bg-neo-cyan border-4 border-neo-black p-6 neo-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 opacity-10 pointer-events-none">
              <span className="material-symbols-outlined text-[100px]">chat</span>
            </div>
            <h3 className="font-headline font-black text-2xl uppercase mb-4">Send a Message</h3>
            {sent ? (
              <div className="bg-white border-3 border-neo-black p-4 font-headline font-bold text-neo-success">
                Message sent! Redirecting to conversation...
              </div>
            ) : (
              <>
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={4}
                  placeholder="Introduce yourself and explain what you'd like to discuss..."
                  className="neo-input mb-4"
                />
                <button
                  onClick={handleSendMessage}
                  className="neo-btn neo-btn-secondary"
                  disabled={sending || !messageText.trim()}
                >
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
