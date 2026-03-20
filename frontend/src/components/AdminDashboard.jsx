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

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="neo-card text-center animate-pulse">
        <p className="font-headline font-bold uppercase">Loading admin dashboard...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-neo-error-bg text-white border-4 border-neo-black p-6 neo-shadow font-headline font-bold text-lg">
        {error}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-28 md:pb-8">
      <div className="mb-6">
        <div className="inline-block bg-neo-error-bg text-white px-4 py-1 font-headline font-bold text-sm border-2 border-neo-black mb-3">
          ADMIN
        </div>
        <h1 className="text-4xl md:text-5xl font-black font-headline tracking-tighter uppercase">Moderation</h1>
      </div>

      {/* Controls */}
      <div className="mb-6">
        <label className="flex items-center gap-3 cursor-pointer font-headline font-bold uppercase text-sm">
          <input
            type="checkbox"
            checked={flaggedOnly}
            onChange={() => setFlaggedOnly(!flaggedOnly)}
            className="neo-checkbox"
          />
          Show flagged only
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 min-h-[500px]">
        {/* Sidebar */}
        <div className="neo-card overflow-y-auto max-h-[70vh] p-4">
          <h3 className="font-headline font-black text-lg uppercase mb-4">
            Conversations ({conversations.length})
          </h3>
          <div className="space-y-2">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`p-3 border-3 border-neo-black cursor-pointer transition-all ${
                  selected?.id === conv.id
                    ? 'bg-neo-yellow neo-shadow-sm'
                    : 'bg-white hover:bg-neo-cyan'
                }`}
                onClick={() => viewConversation(conv.id)}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-headline font-bold text-sm">#{conv.id}</span>
                  {conv.is_flagged && <span className="neo-badge bg-neo-error-bg text-white text-[10px]">Flagged</span>}
                </div>
                <div className="text-sm font-body text-neo-muted">
                  {conv.participants.map((p) => p.full_name).join(', ')}
                </div>
                <div className="text-xs text-neo-outline font-headline mt-1">
                  {new Date(conv.updated_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main */}
        <div className="neo-card p-6">
          {selected ? (
            <>
              <div className="flex justify-between items-center mb-4 pb-4 border-b-4 border-neo-black">
                <h3 className="font-headline font-black text-xl uppercase">Conversation #{selected.id}</h3>
                <button
                  className={`neo-btn neo-btn-sm ${selected.is_flagged ? 'neo-btn-danger' : 'neo-btn-outline'}`}
                  onClick={() => toggleFlag(selected.id, selected.is_flagged)}
                >
                  {selected.is_flagged ? 'Unflag' : 'Flag'}
                </button>
              </div>

              <div className="max-h-[400px] overflow-y-auto mb-4 flex flex-col gap-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`border-3 border-neo-black p-3 max-w-full ${
                      msg.is_moderation ? 'bg-neo-cyan' : 'bg-white'
                    }`}
                  >
                    <div className="flex justify-between gap-4 mb-1">
                      <strong className="font-headline font-bold text-sm uppercase">
                        {msg.sender_name}{msg.is_moderation ? ' (Moderator)' : ''}
                      </strong>
                      <span className="text-xs text-neo-outline">
                        {new Date(msg.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 pt-4 border-t-4 border-neo-black">
                <textarea
                  value={moderatorMsg}
                  onChange={(e) => setModeratorMsg(e.target.value)}
                  placeholder="Enter conversation as moderator..."
                  rows={2}
                  className="neo-input flex-1"
                />
                <button
                  onClick={sendModeratorMessage}
                  className="neo-btn neo-btn-secondary self-end"
                  disabled={!moderatorMsg.trim()}
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-neo-muted">
              <span className="material-symbols-outlined text-6xl mb-4">admin_panel_settings</span>
              <p className="font-headline font-bold uppercase">Select a conversation to review</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
