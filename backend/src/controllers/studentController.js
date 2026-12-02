const { pool } = require('../config/db');
const { isNonEmptyString, isValidEmail } = require('../utils/validators');

async function getProfile(req, res, next) {
  try {
    const userId = req.user.user_id;

    const [userRows] = await pool.execute(
      `SELECT u.user_id, u.full_name, u.roll_number, u.email, u.phone, u.role, u.department, u.created_at,
              d.driver_id, d.license_number, d.badge_code, d.avg_rating, d.total_trips
       FROM users u
       LEFT JOIN drivers d ON u.user_id = d.user_id
       WHERE u.user_id = ?`,
      [userId]
    );

    const [statsRows] = await pool.execute(
      `SELECT
         COUNT(*) AS total_bookings,
         COUNT(CASE WHEN booking_status IN ('confirmed', 'boarded') THEN 1 END) AS active_bookings,
         COUNT(CASE WHEN booking_status = 'completed' THEN 1 END) AS completed_bookings,
         COUNT(CASE WHEN booking_status = 'cancelled' THEN 1 END) AS cancelled_bookings,
         COALESCE(SUM(CASE WHEN booking_status IN ('confirmed', 'boarded', 'completed') THEN fare_amount ELSE 0 END), 0.00) AS total_spent
       FROM bookings
       WHERE student_id = ?`,
      [userId]
    );

    const [historyRows] = await pool.execute(
      `SELECT * FROM vw_student_booking_history
       WHERE student_id = ?
       ORDER BY booked_at DESC`,
      [userId]
    );

    const [ratingRows] = await pool.execute(
      `SELECT rt.rating_id, rt.booking_id, rt.ride_id, rt.rating_value, rt.review_comment, rt.created_at,
              du.full_name AS driver_name, lp.location_name AS pickup_location, ld.location_name AS drop_location
       FROM ratings rt
       INNER JOIN drivers d ON rt.driver_id = d.driver_id
       INNER JOIN users du ON d.user_id = du.user_id
       INNER JOIN rides r ON rt.ride_id = r.ride_id
       INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
       INNER JOIN locations ld ON r.drop_location_id = ld.location_id
       WHERE rt.student_id = ?
       ORDER BY rt.created_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      profile: userRows[0],
      stats: statsRows[0],
      booking_history: historyRows,
      ratings_given: ratingRows,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const userId = req.user.user_id;
    const { full_name, email, phone, department } = req.body;

    if (!isNonEmptyString(full_name, 2, 120)) {
      return res.status(400).json({ success: false, message: 'Full name must be between 2 and 120 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Valid email address is required.' });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone ? String(phone).trim().slice(0, 20) : null;
    const cleanDept = isNonEmptyString(department, 2, 80) ? department.trim() : req.user.department;

    const [dup] = await pool.execute(
      'SELECT user_id FROM users WHERE email = ? AND user_id <> ? LIMIT 1',
      [cleanEmail, userId]
    );
    if (dup.length > 0) {
      return res.status(409).json({ success: false, message: 'This email is already in use by another account.' });
    }

    await pool.execute(
      `UPDATE users
       SET full_name = ?, email = ?, phone = ?, department = ?
       WHERE user_id = ?`,
      [cleanName, cleanEmail, cleanPhone, cleanDept, userId]
    );

    const [updated] = await pool.execute(
      'SELECT user_id, full_name, roll_number, email, phone, role, department, created_at FROM users WHERE user_id = ?',
      [userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      profile: updated[0],
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getProfile, updateProfile };
