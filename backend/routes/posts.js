const express = require('express');
const { run, get, all } = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const POST_WITH_META = `
  SELECT p.*,
    u.first_name, u.last_name, u.username,
    COUNT(DISTINCT l.id) AS like_count,
    COUNT(DISTINCT c.id) AS comment_count
  FROM posts p
  JOIN users u ON p.author_id = u.id
  LEFT JOIN likes l ON l.post_id = p.id
  LEFT JOIN comments c ON c.post_id = p.id
`;

// GET /api/posts
router.get('/', async (req, res) => {
  try {
    const posts = await all(POST_WITH_META + ' GROUP BY p.id ORDER BY p.created_at DESC');
    res.json(posts);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/posts/:id
router.get('/:id', async (req, res) => {
  try {
    const post = await get(POST_WITH_META + ' WHERE p.id = ? GROUP BY p.id', [req.params.id]);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/posts
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, body, tag } = req.body;
    if (!title || !body) return res.status(400).json({ error: 'Title and body are required' });
    const result = await run(
      'INSERT INTO posts (title, body, tag, author_id) VALUES (?, ?, ?, ?)',
      [title, body, tag || 'General', req.user.id]
    );
    const post = await get(POST_WITH_META + ' WHERE p.id = ? GROUP BY p.id', [result.lastInsertRowid]);
    res.status(201).json(post);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/posts/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await get('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    const { title, body, tag } = req.body;
    await run(
      'UPDATE posts SET title = ?, body = ?, tag = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title || post.title, body || post.body, tag || post.tag, req.params.id]
    );
    const updated = await get(POST_WITH_META + ' WHERE p.id = ? GROUP BY p.id', [req.params.id]);
    res.json(updated);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/posts/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await get('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    await run('DELETE FROM posts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Post deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/posts/:id/like
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const existing = await get('SELECT id FROM likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (existing) {
      await run('DELETE FROM likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
      res.json({ liked: false });
    } else {
      await run('INSERT INTO likes (post_id, user_id) VALUES (?, ?)', [req.params.id, req.user.id]);
      res.json({ liked: true });
    }
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/posts/:id/liked
router.get('/:id/liked', authMiddleware, async (req, res) => {
  try {
    const liked = await get('SELECT id FROM likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ liked: !!liked });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
