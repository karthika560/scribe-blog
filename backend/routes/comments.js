const express = require('express');
const { run, get, all } = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/comments?post_id=X
router.get('/', async (req, res) => {
  try {
    const { post_id } = req.query;
    if (!post_id) return res.status(400).json({ error: 'post_id required' });
    const comments = await all(`
      SELECT c.*, u.first_name, u.last_name, u.username
      FROM comments c JOIN users u ON c.author_id = u.id
      WHERE c.post_id = ? ORDER BY c.created_at ASC
    `, [post_id]);
    res.json(comments);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/comments
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { post_id, text } = req.body;
    if (!post_id || !text) return res.status(400).json({ error: 'post_id and text required' });
    const post = await get('SELECT id FROM posts WHERE id = ?', [post_id]);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const result = await run(
      'INSERT INTO comments (post_id, author_id, text) VALUES (?, ?, ?)',
      [post_id, req.user.id, text]
    );
    const comment = await get(`
      SELECT c.*, u.first_name, u.last_name, u.username
      FROM comments c JOIN users u ON c.author_id = u.id WHERE c.id = ?
    `, [result.lastInsertRowid]);
    res.status(201).json(comment);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/comments/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const comment = await get('SELECT * FROM comments WHERE id = ?', [req.params.id]);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.author_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    await run('DELETE FROM comments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Comment deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
