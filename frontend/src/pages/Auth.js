import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [fields, setFields] = useState({ first_name: '', last_name: '', username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function set(key) {
    return e => setFields(f => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const { first_name, last_name, username, password } = fields;

    if (!username || !password) { setError('All fields are required.'); return; }
    if (mode === 'register' && (!first_name || !last_name)) { setError('All fields are required.'); return; }
    if (mode === 'register' && password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true);
    const body = mode === 'register'
      ? { first_name, last_name, username, password }
      : { username, password };

    const res = await fetch(`/api/auth/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) { setError(data.error || 'Something went wrong.'); return; }

    login(data.token, data.user);
    navigate('/');
  }

  return (
    <div style={{ maxWidth: 420, margin: '2rem auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: 28, marginBottom: 4 }}>✦</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#534AB7' }}>Scribe</div>
        <div style={{ fontSize: 14, color: '#888', marginTop: 4 }}>A place for your writing</div>
      </div>

      <div className="card">
        <div className="tabs">
          <button className={`tab-btn${mode === 'login' ? ' active' : ''}`} onClick={() => { setMode('login'); setError(''); }}>Sign in</button>
          <button className={`tab-btn${mode === 'register' ? ' active' : ''}`} onClick={() => { setMode('register'); setError(''); }}>Create account</button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label>First name</label>
                <input placeholder="Alex" value={fields.first_name} onChange={set('first_name')} />
              </div>
              <div className="form-group">
                <label>Last name</label>
                <input placeholder="Chen" value={fields.last_name} onChange={set('last_name')} />
              </div>
            </div>
          )}
          <div className="form-group">
            <label>Username</label>
            <input placeholder="alexchen" value={fields.username} onChange={set('username')} autoFocus />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder={mode === 'register' ? '6+ characters' : '••••••••'} value={fields.password} onChange={set('password')} />
          </div>
          {error && <div className="error-msg" style={{ marginBottom: 12 }}>{error}</div>}
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
}
