const { pool } = require('../config/db');
const { isPositiveInt } = require('../utils/validators');

async function createBooking(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { ride_id, seats_booked = 1, payment_method = 'campus_wallet' } = req.body;
    const studentId = req.user.user_id;

    if (!isPositiveInt(ride_id)) {
      return res.status(400).json({ success: false, message: 'Valid ride_id is required.' });
    }

    const seats = Number(seats_booked);
    if (!Number.isInteger(seats) || seats < 1 || seats > 4) {
      return res.status(400).json({ success: false, message: 'Seats booked must be between 1 and 4.' });
    }

    const allowedMethods = ['campus_wallet', 'upi', 'cash'];
    const method = allowedMethods.includes(payment_method) ? payment_method : 'campus_wallet';

    await conn.query('CALL sp_book_ride(?, ?, ?, ?, @p_booking_id, @p_otp_code, @p_fare_amount)', [
      Number(ride_id),
      studentId,
      seats,
      method,
    ]);

    const [outRows] = await conn.query(
      'SELECT @p_booking_id AS booking_id, @p_otp_code AS otp_code, @p_fare_amount AS fare_amount'
    );

    const bookingId = outRows[0]?.booking_id;
    const [receiptRows] = await conn.execute(
      'SELECT * FROM vw_student_booking_history WHERE booking_id = ?',
      [bookingId]
    );

    return res.status(201).json({
      success: true,
      message: 'Seat booked successfully! Show your 4-digit boarding OTP to the driver.',
      booking: receiptRows[0],
    });
  } catch (err) {
    return next(err);
  } finally {
    conn.release();
  }
}

async function getMyBookings(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM vw_student_booking_history
       WHERE student_id = ?
       ORDER BY booked_at DESC`,
      [req.user.user_id]
    );

    return res.status(200).json({
      success: true,
      bookings: rows,
    });
  } catch (err) {
    return next(err);
  }
}

async function getBookingById(req, res, next) {
  try {
    const bookingId = Number(req.params.id);
    if (!isPositiveInt(bookingId)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID.' });
    }

    const [rows] = await pool.execute(
      'SELECT * FROM vw_student_booking_history WHERE booking_id = ?',
      [bookingId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const booking = rows[0];
    const isOwner = booking.student_id === req.user.user_id;
    const isDriver = req.user.driver_id && booking.driver_id === req.user.driver_id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isDriver && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this booking receipt.' });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (err) {
    return next(err);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const bookingId = Number(req.params.id);
    if (!isPositiveInt(bookingId)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID.' });
    }

    const reason = req.body?.reason ? String(req.body.reason).trim().slice(0, 255) : 'Cancelled by student';

    await pool.query('CALL sp_cancel_booking(?, ?, ?, ?)', [
      bookingId,
      req.user.user_id,
      req.user.role,
      reason,
    ]);

    const [rows] = await pool.execute(
      'SELECT * FROM vw_student_booking_history WHERE booking_id = ?',
      [bookingId]
    );

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled and seat availability restored automatically.',
      booking: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};
