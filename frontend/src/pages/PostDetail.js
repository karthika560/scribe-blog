import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function PostDetail() {
  const { id } = useParams();
  const { user, authHeader } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [liked, setLiked] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/posts/${id}`).then(r => r.json()),
      fetch(`/api/comments?post_id=${id}`).then(r => r.json()),
      user ? fetch(`/api/posts/${id}/liked`, { headers: authHeader() }).then(r => r.json()) : Promise.resolve({ liked: false })
    ]).then(([postData, commentsData, likedData]) => {
      setPost(postData);
      setComments(Array.isArray(commentsData) ? commentsData : []);
      setLiked(likedData.liked);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  async function toggleLike() {
    if (!user) return navigate('/auth');
    const res = await fetch(`/api/posts/${id}/like`, { method: 'POST', headers: authHeader() });
    const data = await res.json();
    setLiked(data.liked);
    setPost(p => ({ ...p, like_count: data.liked ? p.like_count + 1 : p.like_count - 1 }));
  }

  async function submitComment(e) {
    e.preventDefault();
    if (!commentText.trim() || !user) return;
    setSubmitting(true);
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ post_id: id, text: commentText })
    });
    const comment = await res.json();
    setComments(c => [...c, comment]);
    setCommentText('');
    setSubmitting(false);
  }

  async function deleteComment(commentId) {
    if (!window.confirm('Delete this comment?')) return;
    await fetch(`/api/comments/${commentId}`, { method: 'DELETE', headers: authHeader() });
    setComments(c => c.filter(x => x.id !== commentId));
  }

  async function deletePost() {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    await fetch(`/api/posts/${id}`, { method: 'DELETE', headers: authHeader() });
    navigate('/');
  }

  if (loading) return <div className="loading">Loading…</div>;
  if (!post || post.error) return <div className="empty">Post not found.</div>;

  const isOwner = user && user.id === post.author_id;
  const authorName = `${post.first_name} ${post.last_name}`;
  const initials = (post.first_name[0] + (post.last_name?.[0] || '')).toUpperCase();

  return (
    <div>
      <button className="btn btn-sm" style={{ marginBottom: '1rem' }} onClick={() => navigate('/')}>
        ← Back
      </button>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <h1 className="post-full-title">{post.title}</h1>
          {isOwner && (
            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
              <button className="btn btn-sm" onClick={() => navigate(`/edit/${id}`)}>✏ Edit</button>
              <button className="btn btn-sm btn-danger" onClick={deletePost}>🗑</button>
            </div>
          )}
        </div>

        <div className="post-card-meta" style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="avatar avatar-md">{initials}</div>
            <span style={{ fontWeight: 500 }}>{authorName}</span>
          </div>
          <span>{timeAgo(post.created_at)}</span>
          {post.updated_at !== post.created_at && <span style={{ color: '#bbb' }}>edited</span>}
          <span className="tag">{post.tag}</span>
        </div>

        <div className="post-full-body">{post.body}</div>

        <div style={{ marginTop: '1.25rem' }}>
          <button className={`like-btn${liked ? ' liked' : ''}`} onClick={toggleLike}>
            ♥ {post.like_count} like{post.like_count !== 1 ? 's' : ''}
          </button>
        </div>
      </div>

      <div className="card">
        <div className="section-title">{comments.length} comment{comments.length !== 1 ? 's' : ''}</div>

        {comments.length === 0 && (
          <div style={{ color: '#aaa', fontSize: 14, marginBottom: '1rem' }}>No comments yet. Start the conversation.</div>
        )}

        {comments.map(c => {
          const cInitials = (c.first_name[0] + (c.last_name?.[0] || '')).toUpperCase();
          const isCommentOwner = user && user.id === c.author_id;
          return (
            <div className="comment-item" key={c.id}>
              <div className="avatar">{cInitials}</div>
              <div className="comment-body" style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span className="comment-author">{c.first_name} {c.last_name}</span>
                    <span className="comment-time">{timeAgo(c.created_at)}</span>
                  </div>
                  {isCommentOwner && (
                    <button className="btn btn-sm btn-danger" onClick={() => deleteComment(c.id)}>🗑</button>
                  )}
                </div>
                <div className="comment-text">{c.text}</div>
              </div>
            </div>
          );
        })}

        <div className="divider" />

        {user ? (
          <form onSubmit={submitComment}>
            <div className="form-group">
              <label>Leave a comment</label>
              <textarea
                rows={3}
                placeholder="Share your thoughts…"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
              />
            </div>
            <button className="btn btn-primary btn-sm" type="submit" disabled={submitting || !commentText.trim()}>
              {submitting ? 'Posting…' : 'Post comment'}
            </button>
          </form>
        ) : (
          <div style={{ fontSize: 14, color: '#888' }}>
            <button className="btn btn-sm" onClick={() => navigate('/auth')}>Sign in</button>
            {' '}to leave a comment.
          </div>
        )}
      </div>
    </div>
  );
}
