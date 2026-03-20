import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = token ? [
    { to: '/', label: 'Dashboard', icon: 'space_dashboard' },
    { to: '/search', label: 'Find Members', icon: 'person_search' },
    { to: '/messages', label: 'Messages', icon: 'chat' },
    { to: '/admin', label: 'Admin', icon: 'admin_panel_settings' },
  ] : [
    { to: '/login', label: 'Login', icon: 'login' },
    { to: '/register', label: 'Register', icon: 'person_add' },
  ];

  return (
    <>
      <header className="bg-neo-yellow text-neo-black font-headline font-black tracking-tight text-2xl uppercase border-b-4 border-neo-black flex items-center justify-between w-full px-6 py-4 sticky top-0 z-50 neo-shadow">
        <Link to="/" className="flex items-center gap-3 no-underline text-neo-black hover:no-underline">
          <span className="material-symbols-outlined text-3xl">menu_book</span>
          <span className="font-black tracking-tighter text-xl md:text-2xl">Literacy Leaders</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-base">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-neo-black no-underline hover:no-underline px-2 py-1 transition-all ${
                isActive(link.to) ? 'font-bold border-b-4 border-neo-black' : 'hover:bg-neo-cyan'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {token && (
            <>
              <span className="text-sm font-bold opacity-70">
                {user?.first_name || user?.username}
              </span>
              <button onClick={handleLogout} className="neo-btn neo-btn-sm neo-btn-outline">
                Logout
              </button>
            </>
          )}
        </nav>

        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          <span className="material-symbols-outlined text-3xl">{menuOpen ? 'close' : 'menu'}</span>
        </button>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 top-[72px] z-40 bg-neo-bg border-t-4 border-neo-black p-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 text-neo-black no-underline font-headline font-bold text-lg uppercase p-3 border-3 border-neo-black ${
                isActive(link.to) ? 'bg-neo-yellow neo-shadow-sm' : 'bg-white hover:bg-neo-cyan'
              }`}
            >
              <span className="material-symbols-outlined">{link.icon}</span>
              {link.label}
            </Link>
          ))}
          {token && (
            <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="neo-btn neo-btn-secondary w-full justify-center mt-4">
              Logout
            </button>
          )}
        </div>
      )}

      {/* Mobile bottom nav */}
      {token && (
        <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 bg-white border-t-4 border-neo-black shadow-[0px_-6px_0px_0px_rgba(45,47,47,1)]">
          {navLinks.slice(0, 4).map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex flex-col items-center justify-center p-2 no-underline transition-transform ${
                isActive(link.to)
                  ? 'bg-neo-yellow text-neo-black border-2 border-neo-black neo-shadow-sm scale-110'
                  : 'text-neo-black opacity-80 hover:bg-neo-cyan hover:scale-105'
              }`}
            >
              <span className="material-symbols-outlined" style={isActive(link.to) ? { fontVariationSettings: "'FILL' 1" } : {}}>
                {link.icon}
              </span>
              <span className="font-headline font-bold text-[10px] uppercase">{link.label.split(' ').pop()}</span>
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
