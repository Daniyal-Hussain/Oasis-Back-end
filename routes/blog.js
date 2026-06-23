import { Router } from 'express';
import db from '../db/database.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';

const router = Router();

// ── GET /api/blog ────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const { category, search, page = 1, limit = 10 } = req.query;

  let query = 'SELECT * FROM blog_posts WHERE is_published = 1';
  const params = [];

  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }
  if (search) {
    query += ' AND (title LIKE ? OR excerpt LIKE ? OR content LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  // Get total before pagination
  const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
  const { total } = db.prepare(countQuery).get(...params);

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), (Number(page) - 1) * Number(limit));

  const posts = db.prepare(query).all(...params);

  // Get all categories with counts
  const categories = db.prepare(`
    SELECT category, COUNT(*) as count FROM blog_posts WHERE is_published = 1 GROUP BY category ORDER BY category
  `).all();

  res.json({ posts, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)), categories });
});

// ── GET /api/blog/:id ────────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const post = db.prepare('SELECT * FROM blog_posts WHERE id = ? AND is_published = 1').get(req.params.id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  // Get related posts (same category, exclude current)
  const related = db.prepare(
    'SELECT id, title, date, category, img, excerpt FROM blog_posts WHERE category = ? AND id != ? AND is_published = 1 LIMIT 3'
  ).all(post.category, post.id);

  res.json({ ...post, related });
});

// ── POST /api/blog (admin) ───────────────────────────────────────────────────
router.post('/', authenticate, authorizeAdmin, (req, res) => {
  const { title, date, category, author, img, excerpt, content } = req.body;

  const result = db.prepare(`
    INSERT INTO blog_posts (title, date, category, author, img, excerpt, content)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(title, date || new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }), category || 'General', author || 'Admin', img || '', excerpt || '', content || '');

  res.status(201).json({ id: result.lastInsertRowid, message: 'Post created' });
});

// ── PUT /api/blog/:id (admin) ────────────────────────────────────────────────
router.put('/:id', authenticate, authorizeAdmin, (req, res) => {
  const { title, date, category, author, img, excerpt, content, isPublished } = req.body;

  const result = db.prepare(`
    UPDATE blog_posts SET title = ?, date = ?, category = ?, author = ?, img = ?, excerpt = ?, content = ?, is_published = ?
    WHERE id = ?
  `).run(title, date, category, author, img, excerpt, content, isPublished !== undefined ? (isPublished ? 1 : 0) : 1, req.params.id);

  if (result.changes === 0) return res.status(404).json({ error: 'Post not found' });
  res.json({ message: 'Post updated' });
});

// ── DELETE /api/blog/:id (admin) ─────────────────────────────────────────────
router.delete('/:id', authenticate, authorizeAdmin, (req, res) => {
  const result = db.prepare('DELETE FROM blog_posts WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Post not found' });
  res.json({ message: 'Post deleted' });
});

export default router;
