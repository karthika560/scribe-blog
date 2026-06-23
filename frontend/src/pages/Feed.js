import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/posts')
      .then(r => r.json())
      .then(data => { setPosts(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading posts…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Latest posts</h1>
          <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>{posts.length} post{posts.length !== 1 ? 's' : ''}</div>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="empty">No posts yet. Be the first to write something.</div>
      ) : (
        posts.map(post => {
          const authorName = `${post.first_name} ${post.last_name}`;
          const initials = (post.first_name[0] + (post.last_name?.[0] || '')).toUpperCase();
          const excerpt = (post.body || '').slice(0, 200) + (post.body?.length > 200 ? '…' : '');
          return (
            <div className="post-card" key={post.id} onClick={() => navigate(`/post/${post.id}`)}>
              <div className="post-card-title">{post.title}</div>
              <div className="post-card-meta">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className="avatar">{initials}</div>
                  <span>{authorName}</span>
                </div>
                <span>{timeAgo(post.created_at)}</span>
                <span>💬 {post.comment_count}</span>
                <span>♥ {post.like_count}</span>
                <span className="tag">{post.tag}</span>
              </div>
              <div className="post-card-excerpt">{excerpt}</div>
            </div>
          );
        })
      )}
    </div>
  );
}
