import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Messaging() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/messaging/conversations/')
      .then((res) => setConversations(res.data.results || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading conversations...</div>;

  return (
    <div className="messaging-page">
      <h1>Messages</h1>
      {conversations.length === 0 ? (
        <div className="empty-state">
          <p>No conversations yet.</p>
          <p>Find literacy leaders to connect with on the <Link to="/search">search page</Link>.</p>
        </div>
      ) : (
        <div className="conversation-list">
          {conversations.map((conv) => {
            const otherParticipants = conv.participants.filter((p) => p.id !== user?.id);
            const displayName = otherParticipants.map((p) => p.full_name).join(', ') || 'Conversation';
            return (
              <Link to={`/messages/${conv.id}`} key={conv.id} className="conversation-item">
                <div className="conversation-avatar">
                  {otherParticipants[0]?.full_name?.[0] || '?'}
                </div>
                <div className="conversation-info">
                  <div className="conversation-header">
                    <span className="conversation-name">{displayName}</span>
                    {conv.unread_count > 0 && (
                      <span className="unread-badge">{conv.unread_count}</span>
                    )}
                  </div>
                  {conv.last_message && (
                    <p className="conversation-preview">
                      {conv.last_message.sender_name}: {conv.last_message.content.substring(0, 80)}
                      {conv.last_message.content.length > 80 ? '...' : ''}
                    </p>
                  )}
                  <span className="conversation-time">
                    {new Date(conv.updated_at).toLocaleDateString()}
                  </span>
                </div>
                {conv.is_flagged && <span className="badge badge-flag">Flagged</span>}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
