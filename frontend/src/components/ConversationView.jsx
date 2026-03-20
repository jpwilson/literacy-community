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
      // Mark as read
      api.post(`/messaging/conversations/${id}/read/`).catch(() => {});
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll every 5s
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

  if (loading) return <div className="loading">Loading messages...</div>;

  return (
    <div className="conversation-view">
      <div className="messages-container">
        {messages.length === 0 ? (
          <p className="empty-state">No messages yet. Start the conversation!</p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`message ${msg.sender === user?.id ? 'message-sent' : 'message-received'} ${msg.is_moderation ? 'message-moderator' : ''}`}
            >
              <div className="message-header">
                <span className="message-sender">
                  {msg.sender_name}
                  {msg.is_moderation && ' (Moderator)'}
                </span>
                <span className="message-time">
                  {new Date(msg.timestamp).toLocaleString()}
                </span>
              </div>
              <div className="message-content">{msg.content}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="message-input">
        <textarea
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Enter to send)"
          rows={2}
        />
        <button onClick={handleSend} className="btn btn-primary" disabled={sending || !newMessage.trim()}>
          {sending ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
