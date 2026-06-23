import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import db from '../db/database.js';

const router = Router();

// ── POST /api/newsletter ─────────────────────────────────────────────────────
router.post('/', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email } = req.body;

  // Check if already subscribed
  const existing = db.prepare('SELECT id, is_active FROM newsletter_subscribers WHERE email = ?').get(email);
  if (existing) {
    if (existing.is_active) {
      return res.json({ message: 'You are already subscribed to our newsletter.' });
    }
    // Re-activate
    db.prepare('UPDATE newsletter_subscribers SET is_active = 1 WHERE id = ?').run(existing.id);
    return res.json({ message: 'Welcome back! Your subscription has been reactivated.' });
  }

  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(email);
  res.status(201).json({ message: 'Successfully subscribed! You\'ll receive our exclusive offers and updates.' });
});

export default router;
