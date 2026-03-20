import React, { useState, useEffect } from 'react';
import api from '../api';

export default function AdminDashboard() {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [moderatorMsg, setModeratorMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  const fetchConversations = async () => {
    try {
      const params = flaggedOnly ? '?flagged=true' : '';
      const res = await api.get(`/moderation/conversations/${params}`);
      setConversations(res.data);
      setError('');
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Admin access required. Please sign in with an admin account.');
      } else {
        setError('Failed to load conversations.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [flaggedOnly]);

  const viewConversation = async (convId) => {
    try {
      const res = await api.get(`/moderation/conversations/${convId}/`);
      setSelected(res.data.conversation);
      setMessages(res.data.messages);
    } catch {
      alert('Failed to load conversation');
    }
  };

  const toggleFlag = async (convId, currentFlagged) => {
    try {
      await api.post(`/moderation/conversations/${convId}/flag/`, {
        flagged: !currentFlagged,
        reason: !currentFlagged ? 'Flagged by moderator for review' : '',
      });
      fetchConversations();
      if (selected?.id === convId) {
        setSelected({ ...selected, is_flagged: !currentFlagged });
      }
    } catch {
      alert('Failed to update flag');
    }
  };

  const sendModeratorMessage = async () => {
    if (!moderatorMsg.trim() || !selected) return;
    try {
      await api.post(`/moderation/conversations/${selected.id}/moderate/`, {
        content: moderatorMsg,
      });
      setModeratorMsg('');
      viewConversation(selected.id);
    } catch {
      alert('Failed to send message');
    }
  };

  if (loading) return <div className="loading">Loading admin dashboard...</div>;
  if (error) return <div className="error-message" style={{ margin: '2rem' }}>{error}</div>;

  return (
    <div className="admin-dashboard">
      <h1>Admin Moderation</h1>

      <div className="admin-controls">
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={flaggedOnly}
            onChange={() => setFlaggedOnly(!flaggedOnly)}
          />
          Show flagged only
        </label>
      </div>

      <div className="admin-layout">
        <div className="admin-sidebar">
          <h3>Conversations ({conversations.length})</h3>
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`admin-conv-item ${selected?.id === conv.id ? 'active' : ''}`}
              onClick={() => viewConversation(conv.id)}
            >
              <div className="admin-conv-header">
                <span>#{conv.id}</span>
                {conv.is_flagged && <span className="badge badge-flag">Flagged</span>}
              </div>
              <div className="admin-conv-participants">
                {conv.participants.map((p) => p.full_name).join(', ')}
              </div>
              <div className="admin-conv-date">
                {new Date(conv.updated_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>

        <div className="admin-main">
          {selected ? (
            <>
              <div className="admin-conv-detail-header">
                <h3>Conversation #{selected.id}</h3>
                <button
                  className={`btn btn-sm ${selected.is_flagged ? 'btn-danger' : 'btn-outline'}`}
                  onClick={() => toggleFlag(selected.id, selected.is_flagged)}
                >
                  {selected.is_flagged ? 'Unflag' : 'Flag'}
                </button>
              </div>
              <div className="admin-messages">
                {messages.map((msg) => (
                  <div key={msg.id} className={`message ${msg.is_moderation ? 'message-moderator' : ''}`}>
                    <div className="message-header">
                      <strong>{msg.sender_name}{msg.is_moderation ? ' (Moderator)' : ''}</strong>
                      <span className="message-time">
                        {new Date(msg.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="message-content">{msg.content}</div>
                  </div>
                ))}
              </div>
              <div className="admin-moderate">
                <textarea
                  value={moderatorMsg}
                  onChange={(e) => setModeratorMsg(e.target.value)}
                  placeholder="Enter conversation as moderator..."
                  rows={2}
                />
                <button
                  onClick={sendModeratorMessage}
                  className="btn btn-primary"
                  disabled={!moderatorMsg.trim()}
                >
                  Send as Moderator
                </button>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p>Select a conversation to review</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
