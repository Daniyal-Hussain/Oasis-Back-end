import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import db from '../db/database.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';

const router = Router();

// ── POST /api/contact ────────────────────────────────────────────────────────
router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('message').trim().notEmpty().withMessage('Message is required'),
  body('phone').optional().trim(),
  body('subject').optional().trim(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, phone, subject, message } = req.body;

  db.prepare(`
    INSERT INTO contacts (name, email, phone, subject, message)
    VALUES (?, ?, ?, ?, ?)
  `).run(name, email, phone || '', subject || 'General Inquiry', message);

  res.status(201).json({ message: 'Message sent successfully. Our team will respond within 24 hours.' });
});

// ── GET /api/admin/contacts ──────────────────────────────────────────────────
router.get('/admin/all', authenticate, authorizeAdmin, (req, res) => {
  const { isRead, page = 1, limit = 20 } = req.query;

  let query = 'SELECT * FROM contacts';
  const params = [];

  if (isRead !== undefined) {
    query += ' WHERE is_read = ?';
    params.push(Number(isRead));
  }

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), (Number(page) - 1) * Number(limit));

  const contacts = db.prepare(query).all(...params);
  const { total } = db.prepare('SELECT COUNT(*) as total FROM contacts').get();

  res.json({ contacts, total, page: Number(page) });
});

// ── PUT /api/admin/contacts/:id/read ─────────────────────────────────────────
router.put('/admin/:id/read', authenticate, authorizeAdmin, (req, res) => {
  db.prepare('UPDATE contacts SET is_read = 1 WHERE id = ?').run(req.params.id);
  res.json({ message: 'Marked as read' });
});

export default router;
