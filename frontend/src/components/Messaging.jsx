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

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="neo-card text-center animate-pulse">
        <p className="font-headline font-bold uppercase">Loading conversations...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-28 md:pb-8">
      <div className="mb-8">
        <div className="inline-block bg-neo-cyan text-neo-black px-4 py-1 font-headline font-bold text-sm border-2 border-neo-black mb-3">
          MESSAGING
        </div>
        <h1 className="text-4xl md:text-5xl font-black font-headline tracking-tighter uppercase">Messages</h1>
      </div>

      {conversations.length === 0 ? (
        <div className="neo-card text-center py-12">
          <span className="material-symbols-outlined text-6xl text-neo-muted mb-4">chat_bubble_outline</span>
          <p className="font-headline font-bold uppercase text-xl mb-2">No conversations yet</p>
          <p className="text-neo-muted mb-6">Find literacy leaders to connect with</p>
          <Link to="/search" className="neo-btn neo-btn-primary no-underline">
            <span className="material-symbols-outlined">person_search</span>
            Find Members
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {conversations.map((conv) => {
            const otherParticipants = conv.participants.filter((p) => p.id !== user?.id);
            const displayName = otherParticipants.map((p) => p.full_name).join(', ') || 'Conversation';
            const initial = otherParticipants[0]?.full_name?.[0] || '?';

            return (
              <Link
                to={`/messages/${conv.id}`}
                key={conv.id}
                className="flex items-center gap-4 p-4 bg-white border-3 border-neo-black no-underline text-neo-black hover:no-underline hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#2d2f2f] transition-all neo-shadow-sm"
              >
                {otherParticipants[0]?.avatar_url ? (
                  <img src={otherParticipants[0].avatar_url} alt={displayName} className="w-12 h-12 object-cover border-3 border-neo-black flex-shrink-0" />
                ) : (
                  <div className="w-12 h-12 bg-neo-pink text-white flex items-center justify-center font-headline font-black text-lg border-3 border-neo-black flex-shrink-0">
                    {initial}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-headline font-black text-base uppercase">{displayName}</span>
                    {conv.unread_count > 0 && (
                      <span className="bg-neo-pink text-white font-headline font-black text-xs px-2 py-0.5 border-2 border-neo-black">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                  {conv.last_message && (
                    <p className="text-sm text-neo-muted mt-1 truncate">
                      {conv.last_message.sender_name}: {conv.last_message.content.substring(0, 80)}
                      {conv.last_message.content.length > 80 ? '...' : ''}
                    </p>
                  )}
                  <span className="text-xs text-neo-outline font-headline">
                    {new Date(conv.updated_at).toLocaleDateString()}
                  </span>
                </div>
                {conv.is_flagged && <span className="neo-badge bg-neo-error-bg text-white">Flagged</span>}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
