const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./models/db');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Scribe API running' });
});

app.listen(PORT, () => {
  console.log(`Scribe API running on http://localhost:${PORT}`);
});
