const { pool } = require('../config/db');
const { isPositiveInt } = require('../utils/validators');

async function createRating(req, res, next) {
  try {
    const { booking_id, rating_value, review_comment } = req.body;
    const studentId = req.user.user_id;

    if (!isPositiveInt(booking_id)) {
      return res.status(400).json({ success: false, message: 'Valid booking_id is required.' });
    }

    const score = Number(rating_value);
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5.' });
    }

    const [bookings] = await pool.execute(
      `SELECT b.booking_id, b.ride_id, b.student_id, b.booking_status, r.driver_id
       FROM bookings b
       INNER JOIN rides r ON b.ride_id = r.ride_id
       WHERE b.booking_id = ?`,
      [Number(booking_id)]
    );

    if (bookings.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const booking = bookings[0];
    if (booking.student_id !== studentId) {
      return res.status(403).json({ success: false, message: 'You can only rate rides you booked.' });
    }
    if (booking.booking_status !== 'completed') {
      return res.status(400).json({ success: false, message: 'You can submit a rating only after the driver completes the trip.' });
    }

    const [existing] = await pool.execute('SELECT rating_id FROM ratings WHERE booking_id = ?', [booking.booking_id]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'You have already rated this trip.' });
    }

    const cleanComment = review_comment ? String(review_comment).trim().slice(0, 500) : null;

    // Trigger trg_rating_after_insert automatically updates drivers.avg_rating
    const [result] = await pool.execute(
      `INSERT INTO ratings (booking_id, ride_id, student_id, driver_id, rating_value, review_comment)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [booking.booking_id, booking.ride_id, studentId, booking.driver_id, score, cleanComment]
    );

    const [created] = await pool.execute('SELECT * FROM ratings WHERE rating_id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Thank you for rating your campus driver!',
      rating: created[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyRatings(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT rt.*, du.full_name AS driver_name, lp.location_name AS pickup_location, ld.location_name AS drop_location
       FROM ratings rt
       INNER JOIN drivers d ON rt.driver_id = d.driver_id
       INNER JOIN users du ON d.user_id = du.user_id
       INNER JOIN rides r ON rt.ride_id = r.ride_id
       INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
       INNER JOIN locations ld ON r.drop_location_id = ld.location_id
       WHERE rt.student_id = ?
       ORDER BY rt.created_at DESC`,
      [req.user.user_id]
    );

    return res.status(200).json({ success: true, ratings: rows });
  } catch (err) {
    return next(err);
  }
}

module.exports = { createRating, getMyRatings };
