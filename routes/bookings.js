import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import db from '../db/database.js';
import { authenticate, authorizeAdmin, optionalAuth } from '../middleware/auth.js';
import { sendBookingConfirmation } from '../services/email.js';

const router = Router();

// ── POST /api/bookings ───────────────────────────────────────────────────────
router.post('/', optionalAuth, [
  body('roomId').isInt().withMessage('Room ID is required'),
  body('checkIn').notEmpty().withMessage('Check-in date is required'),
  body('checkOut').notEmpty().withMessage('Check-out date is required'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { roomId, checkIn, checkOut, adults, children, firstName, lastName, email, phone, specialRequests } = req.body;

  // Validate room exists
  const room = db.prepare('SELECT * FROM rooms WHERE id = ? AND is_active = 1').get(roomId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  // Check availability
  const conflict = db.prepare(`
    SELECT id FROM bookings 
    WHERE room_id = ? AND status NOT IN ('cancelled') 
    AND check_in < ? AND check_out > ?
  `).get(roomId, checkOut, checkIn);

  if (conflict) {
    return res.status(409).json({ error: 'Room is not available for the selected dates' });
  }

  // Calculate total
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
  if (nights <= 0) {
    return res.status(400).json({ error: 'Check-out must be after check-in' });
  }

  const subtotal = room.price * nights;
  const tax = Math.round(subtotal * 0.1); // 10% tax
  const totalAmount = subtotal + tax;

  const result = db.prepare(`
    INSERT INTO bookings (user_id, room_id, check_in, check_out, adults, children, first_name, last_name, email, phone, special_requests, total_amount, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
  `).run(
    req.user?.id || null,
    roomId, checkIn, checkOut,
    adults || 1, children || 0,
    firstName, lastName, email,
    phone || '', specialRequests || '',
    totalAmount
  );

  const bookingResponse = {
    id: result.lastInsertRowid,
    roomName: room.name,
    checkIn,
    checkOut,
    nights,
    adults: adults || 1,
    children: children || 0,
    firstName,
    lastName,
    email,
    subtotal,
    tax,
    totalAmount,
    status: 'confirmed',
  };

  // Send confirmation email (which includes BCC to team)
  sendBookingConfirmation(bookingResponse);

  res.status(201).json({
    message: 'Booking confirmed successfully',
    booking: bookingResponse,
  });
});

// ── GET /api/bookings ── user's bookings ─────────────────────────────────────
router.get('/', authenticate, (req, res) => {
  const bookings = db.prepare(`
    SELECT b.*, r.name as room_name, r.img as room_img, r.category as room_category
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `).all(req.user.id);

  res.json(bookings);
});

// ── GET /api/bookings/:id ────────────────────────────────────────────────────
router.get('/:id', authenticate, (req, res) => {
  const booking = db.prepare(`
    SELECT b.*, r.name as room_name, r.img as room_img, r.category as room_category, r.price as room_price
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    WHERE b.id = ? AND (b.user_id = ? OR ? = 'admin')
  `).get(req.params.id, req.user.id, req.user.role);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  res.json(booking);
});

// ── PUT /api/bookings/:id/cancel ─────────────────────────────────────────────
router.put('/:id/cancel', authenticate, (req, res) => {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  if (booking.status === 'cancelled') {
    return res.status(400).json({ error: 'Booking is already cancelled' });
  }

  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('cancelled', req.params.id);
  res.json({ message: 'Booking cancelled successfully' });
});

// ── GET /api/admin/bookings ──────────────────────────────────────────────────
router.get('/admin/all', authenticate, authorizeAdmin, (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  let query = `
    SELECT b.*, r.name as room_name, r.img as room_img, r.category as room_category
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
  `;
  const params = [];

  if (status) {
    query += ' WHERE b.status = ?';
    params.push(status);
  }

  query += ' ORDER BY b.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), (Number(page) - 1) * Number(limit));

  const bookings = db.prepare(query).all(...params);

  // Get total count
  let countQuery = 'SELECT COUNT(*) as total FROM bookings';
  if (status) {
    countQuery += ' WHERE status = ?';
  }
  const { total } = db.prepare(countQuery).get(...(status ? [status] : []));

  res.json({ bookings, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
});

// ── PUT /api/admin/bookings/:id/status ───────────────────────────────────────
router.put('/admin/:id/status', authenticate, authorizeAdmin, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  const result = db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Booking not found' });

  res.json({ message: 'Booking status updated successfully' });
});

export default router;
