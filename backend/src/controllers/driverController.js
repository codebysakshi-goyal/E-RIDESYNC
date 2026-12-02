const { pool } = require('../config/db');
const { isPositiveInt, isValidOtp } = require('../utils/validators');

async function getDriverDashboard(req, res, next) {
  try {
    const driverId = req.user.driver_id;
    if (!driverId) {
      return res.status(403).json({ success: false, message: 'Driver profile not found for this account.' });
    }

    const [driverRows] = await pool.execute(
      `SELECT d.*, u.full_name, u.roll_number, u.email, u.phone
       FROM drivers d
       INNER JOIN users u ON d.user_id = u.user_id
       WHERE d.driver_id = ?`,
      [driverId]
    );

    const [vehicles] = await pool.execute(
      'SELECT * FROM vehicles WHERE driver_id = ? AND is_active = 1',
      [driverId]
    );

    const [rides] = await pool.execute(
      `SELECT * FROM vw_driver_trip_history
       WHERE driver_id = ?
       ORDER BY departure_time DESC`,
      [driverId]
    );

    const [passengers] = await pool.execute(
      `SELECT b.booking_id, b.ride_id, b.seats_booked, b.fare_amount, b.booking_status, b.booked_at,
              u.full_name AS student_name, u.roll_number AS student_roll_number, u.phone AS student_phone,
              otp.is_verified AS otp_verified, otp.verified_at
       FROM bookings b
       INNER JOIN rides r ON b.ride_id = r.ride_id
       INNER JOIN users u ON b.student_id = u.user_id
       LEFT JOIN otp_verifications otp ON b.booking_id = otp.booking_id
       WHERE r.driver_id = ?
       ORDER BY b.booked_at DESC`,
      [driverId]
    );

    const [ratings] = await pool.execute(
      `SELECT rt.rating_id, rt.ride_id, rt.rating_value, rt.review_comment, rt.created_at,
              u.full_name AS student_name, u.roll_number AS student_roll_number,
              lp.location_name AS pickup_location, ld.location_name AS drop_location
       FROM ratings rt
       INNER JOIN users u ON rt.student_id = u.user_id
       INNER JOIN rides r ON rt.ride_id = r.ride_id
       INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
       INNER JOIN locations ld ON r.drop_location_id = ld.location_id
       WHERE rt.driver_id = ?
       ORDER BY rt.created_at DESC`,
      [driverId]
    );

    const passengersByRide = passengers.reduce((acc, p) => {
      if (!acc[p.ride_id]) acc[p.ride_id] = [];
      acc[p.ride_id].push(p);
      return acc;
    }, {});

    const enrichedRides = rides.map((ride) => ({
      ...ride,
      passengers: passengersByRide[ride.ride_id] || [],
    }));

    return res.status(200).json({
      success: true,
      driver: driverRows[0],
      vehicles,
      rides: enrichedRides,
      ratings,
    });
  } catch (err) {
    return next(err);
  }
}

async function verifyBoardingOtp(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { booking_id, otp_code } = req.body;
    const driverId = req.user.driver_id;

    if (!driverId) {
      return res.status(403).json({ success: false, message: 'Driver profile required.' });
    }
    if (!isPositiveInt(booking_id)) {
      return res.status(400).json({ success: false, message: 'Valid booking_id is required.' });
    }
    if (!isValidOtp(String(otp_code || ''))) {
      return res.status(400).json({ success: false, message: 'OTP must be a 4-digit code.' });
    }

    await conn.beginTransaction();

    const [rows] = await conn.execute(
      `SELECT b.booking_id, b.ride_id, b.booking_status, r.driver_id, r.status AS ride_status,
              otp.otp_id, otp.otp_code, otp.is_verified, otp.expires_at
       FROM bookings b
       INNER JOIN rides r ON b.ride_id = r.ride_id
       INNER JOIN otp_verifications otp ON b.booking_id = otp.booking_id
       WHERE b.booking_id = ?
       FOR UPDATE`,
      [Number(booking_id)]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Booking or OTP record not found.' });
    }

    const record = rows[0];
    if (record.driver_id !== driverId && req.user.role !== 'admin') {
      await conn.rollback();
      return res.status(403).json({ success: false, message: 'This booking does not belong to your ride.' });
    }
    if (record.booking_status === 'cancelled') {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Cannot verify OTP for a cancelled booking.' });
    }
    if (record.is_verified) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Boarding OTP is already verified.' });
    }
    if (record.otp_code !== String(otp_code).trim()) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Incorrect 4-digit OTP code. Please ask the student to recheck.' });
    }

    await conn.execute(
      `UPDATE otp_verifications
       SET is_verified = 1, verified_by_driver_id = ?, verified_at = NOW()
       WHERE otp_id = ?`,
      [driverId, record.otp_id]
    );

    await conn.execute(
      `UPDATE bookings SET booking_status = 'boarded' WHERE booking_id = ?`,
      [record.booking_id]
    );

    if (record.ride_status === 'scheduled') {
      await conn.execute(
        `UPDATE rides SET status = 'in_progress' WHERE ride_id = ?`,
        [record.ride_id]
      );
    }

    await conn.commit();

    return res.status(200).json({
      success: true,
      message: 'Boarding OTP verified! Passenger marked as boarded.',
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

module.exports = {
  getDriverDashboard,
  verifyBoardingOtp,
};
