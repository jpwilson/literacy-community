import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function ConversationView() {
  const { id } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/messaging/conversations/${id}/messages/`);
      setMessages(res.data.results || res.data);
      api.post(`/messaging/conversations/${id}/read/`).catch(() => {});
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      await api.post('/messaging/send/', {
        conversation_id: parseInt(id),
        content: newMessage,
      });
      setNewMessage('');
      await fetchMessages();
    } catch {
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="neo-card text-center animate-pulse">
        <p className="font-headline font-bold uppercase">Loading messages...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 pb-28 md:pb-4 flex flex-col" style={{ height: 'calc(100vh - 90px)' }}>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-3">
        {messages.length === 0 ? (
          <div className="neo-card text-center my-auto">
            <span className="material-symbols-outlined text-5xl text-neo-muted">chat_bubble_outline</span>
            <p className="font-headline font-bold uppercase mt-2">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`neo-message ${
                msg.sender === user?.id ? 'neo-message-sent' : 'neo-message-received'
              } ${msg.is_moderation ? 'neo-message-moderator' : ''}`}
            >
              <div className="flex justify-between gap-4 mb-1">
                <span className="font-headline font-bold text-xs uppercase opacity-80">
                  {msg.sender_name}
                  {msg.is_moderation && ' (Moderator)'}
                </span>
                <span className="text-xs opacity-60">
                  {new Date(msg.timestamp).toLocaleString()}
                </span>
              </div>
              <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3 pt-4 border-t-4 border-neo-black">
        <textarea
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Enter to send)"
          rows={2}
          className="neo-input flex-1"
        />
        <button onClick={handleSend} className="neo-btn neo-btn-primary self-end" disabled={sending || !newMessage.trim()}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
        </button>
      </div>
    </div>
  );
}
