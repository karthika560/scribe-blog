import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TAGS = ['General', 'Technology', 'Design', 'Life', 'Science', 'Culture'];

export default function Editor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const { authHeader } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState('General');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      fetch(`/api/posts/${id}`)
        .then(r => r.json())
        .then(post => {
          setTitle(post.title || '');
          setBody(post.body || '');
          setTag(post.tag || 'General');
        });
    }
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) { setError('Title and content are required.'); return; }
    setSaving(true);
    setError('');

    const url = isEditing ? `/api/posts/${id}` : '/api/posts';
    const method = isEditing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ title, body, tag })
    });

    if (res.ok) {
      const post = await res.json();
      navigate(`/post/${post.id}`);
    } else {
      const err = await res.json();
      setError(err.error || 'Something went wrong.');
      setSaving(false);
    }
  }

  return (
    <div>
      <button className="btn btn-sm" style={{ marginBottom: '1rem' }} onClick={() => navigate(-1)}>
        ← Cancel
      </button>
      <div className="card">
        <h1 style={{ fontSize: 18, fontWeight: 600, marginBottom: '1.25rem' }}>
          {isEditing ? 'Edit post' : 'New post'}
        </h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              placeholder="What's this post about?"
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={tag} onChange={e => setTag(e.target.value)}>
              {TAGS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea
              rows={10}
              placeholder="Write your post here…"
              value={body}
              onChange={e => setBody(e.target.value)}
            />
          </div>
          {error && <div className="error-msg" style={{ marginBottom: 12 }}>{error}</div>}
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Publish post'}
          </button>
        </form>
      </div>
    </div>
  );
}
