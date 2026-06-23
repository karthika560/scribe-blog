import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/auth');
  }

  const initials = user ? (user.first_name[0] + (user.last_name?.[0] || '')).toUpperCase() : '';

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        ✦ Scribe
      </Link>
      <div className="navbar-actions">
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className="avatar">{initials}</div>
              <span className="nav-user">{user.first_name}</span>
            </div>
            <Link to="/new" className="btn btn-primary">+ New post</Link>
            <button className="btn btn-sm" onClick={handleLogout}>Sign out</button>
          </>
        ) : (
          <Link to="/auth" className="btn btn-primary">Sign in</Link>
        )}
      </div>
    </nav>
  );
}
