import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import MemberSearch from './components/MemberSearch';
import MemberProfile from './components/MemberProfile';
import Messaging from './components/Messaging';
import ConversationView from './components/ConversationView';
import AdminDashboard from './components/AdminDashboard';

function PrivateRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/search" element={<PrivateRoute><MemberSearch /></PrivateRoute>} />
          <Route path="/members/:id" element={<PrivateRoute><MemberProfile /></PrivateRoute>} />
          <Route path="/messages" element={<PrivateRoute><Messaging /></PrivateRoute>} />
          <Route path="/messages/:id" element={<PrivateRoute><ConversationView /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
