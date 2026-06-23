import { Router } from 'express';
import db from '../db/database.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';

const router = Router();

// ── GET /api/rooms ───────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const { category, minPrice, maxPrice, guests } = req.query;

  let query = 'SELECT * FROM rooms WHERE is_active = 1';
  const params = [];

  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }
  if (minPrice) {
    query += ' AND price >= ?';
    params.push(Number(minPrice));
  }
  if (maxPrice) {
    query += ' AND price <= ?';
    params.push(Number(maxPrice));
  }
  if (guests) {
    query += ' AND guests >= ?';
    params.push(Number(guests));
  }

  query += ' ORDER BY price ASC';
  const rooms = db.prepare(query).all(...params);

  // Parse JSON fields
  const parsed = rooms.map(room => ({
    ...room,
    gallery: JSON.parse(room.gallery || '[]'),
    amenities: JSON.parse(room.amenities || '[]'),
  }));

  res.json(parsed);
});

// ── GET /api/rooms/availability ──────────────────────────────────────────────
router.get('/availability', (req, res) => {
  const { checkIn, checkOut, guests: guestCount, category } = req.query;

  if (!checkIn || !checkOut) {
    return res.status(400).json({ error: 'checkIn and checkOut dates are required' });
  }

  // Find rooms that DON'T have conflicting bookings
  let query = `
    SELECT r.* FROM rooms r
    WHERE r.is_active = 1
    AND r.id NOT IN (
      SELECT b.room_id FROM bookings b
      WHERE b.status NOT IN ('cancelled')
      AND b.check_in < ? AND b.check_out > ?
    )
  `;
  const params = [checkOut, checkIn];

  if (guestCount) {
    query += ' AND r.guests >= ?';
    params.push(Number(guestCount));
  }
  if (category && category !== 'All') {
    query += ' AND r.category = ?';
    params.push(category);
  }

  query += ' ORDER BY r.price ASC';
  const rooms = db.prepare(query).all(...params);

  const parsed = rooms.map(room => ({
    ...room,
    gallery: JSON.parse(room.gallery || '[]'),
    amenities: JSON.parse(room.amenities || '[]'),
  }));

  res.json(parsed);
});

// ── GET /api/rooms/:id ───────────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ? AND is_active = 1').get(req.params.id);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  room.gallery = JSON.parse(room.gallery || '[]');
  room.amenities = JSON.parse(room.amenities || '[]');

  res.json(room);
});

// ── POST /api/rooms (admin) ──────────────────────────────────────────────────
router.post('/', authenticate, authorizeAdmin, (req, res) => {
  const { name, price, category, beds, baths, size, img, gallery, description, guests, rating, amenities } = req.body;

  const result = db.prepare(`
    INSERT INTO rooms (name, price, category, beds, baths, size, img, gallery, description, guests, rating, amenities)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, price, category, beds || 1, baths || 1, size || '', img || '', JSON.stringify(gallery || []), description || '', guests || 2, rating || 5.0, JSON.stringify(amenities || []));

  res.status(201).json({ id: result.lastInsertRowid, message: 'Room created successfully' });
});

// ── PUT /api/rooms/:id (admin) ───────────────────────────────────────────────
router.put('/:id', authenticate, authorizeAdmin, (req, res) => {
  const existing = db.prepare('SELECT id FROM rooms WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Room not found' });

  const { name, price, category, beds, baths, size, img, gallery, description, guests, rating, amenities } = req.body;

  db.prepare(`
    UPDATE rooms SET name = ?, price = ?, category = ?, beds = ?, baths = ?, size = ?, img = ?, gallery = ?, description = ?, guests = ?, rating = ?, amenities = ?
    WHERE id = ?
  `).run(name, price, category, beds, baths, size, img, JSON.stringify(gallery || []), description, guests, rating, JSON.stringify(amenities || []), req.params.id);

  res.json({ message: 'Room updated successfully' });
});

// ── DELETE /api/rooms/:id (admin) ────────────────────────────────────────────
router.delete('/:id', authenticate, authorizeAdmin, (req, res) => {
  const result = db.prepare('UPDATE rooms SET is_active = 0 WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Room not found' });
  res.json({ message: 'Room deleted successfully' });
});

export default router;
