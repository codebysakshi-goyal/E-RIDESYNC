const { pool } = require('../config/db');
const { isPositiveInt } = require('../utils/validators');

async function getRides(req, res, next) {
  try {
    const { pickup_id, drop_id, date, min_seats, status } = req.query;

    const pickupId = pickup_id ? Number(pickup_id) : null;
    const dropId = drop_id ? Number(drop_id) : null;
    const minSeats = min_seats ? Number(min_seats) : 1;
    const rideDate = date && String(date).trim() !== '' ? String(date).trim() : null;

    if (status === 'all') {
      const [rows] = await pool.execute(
        `SELECT r.ride_id, r.departure_time, r.total_seats, r.available_seats,
                (r.total_seats - r.available_seats) AS booked_seats,
                r.total_trip_fare, ROUND(r.total_trip_fare / r.total_seats, 2) AS pooled_fare_per_seat,
                r.status, r.notes,
                lp.location_id AS pickup_location_id, lp.location_name AS pickup_location, lp.zone_type AS pickup_zone,
                ld.location_id AS drop_location_id, ld.location_name AS drop_location, ld.zone_type AS drop_zone,
                d.driver_id, u.full_name AS driver_name, d.badge_code AS driver_badge, d.avg_rating AS driver_rating,
                v.vehicle_id, v.vehicle_number, v.vehicle_model, v.vehicle_type, v.capacity AS vehicle_capacity, v.battery_status
         FROM rides r
         INNER JOIN drivers d ON r.driver_id = d.driver_id
         INNER JOIN users u ON d.user_id = u.user_id
         INNER JOIN vehicles v ON r.vehicle_id = v.vehicle_id
         INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
         INNER JOIN locations ld ON r.drop_location_id = ld.location_id
         WHERE (? IS NULL OR r.pickup_location_id = ?)
           AND (? IS NULL OR r.drop_location_id = ?)
           AND (? IS NULL OR DATE(r.departure_time) = ?)
         ORDER BY r.departure_time DESC`,
        [pickupId, pickupId, dropId, dropId, rideDate, rideDate]
      );
      return res.status(200).json({ success: true, rides: rows });
    }

    // Use stored procedure sp_get_ride_availability for student search
    const [resultSets] = await pool.query('CALL sp_get_ride_availability(?, ?, ?, ?)', [
      pickupId,
      dropId,
      rideDate,
      minSeats,
    ]);

    return res.status(200).json({
      success: true,
      rides: resultSets[0] || [],
    });
  } catch (err) {
    return next(err);
  }
}

async function getRideById(req, res, next) {
  try {
    const rideId = Number(req.params.id);
    if (!isPositiveInt(rideId)) {
      return res.status(400).json({ success: false, message: 'Invalid ride ID.' });
    }

    const [rows] = await pool.execute(
      `SELECT r.ride_id, r.departure_time, r.total_seats, r.available_seats,
              (r.total_seats - r.available_seats) AS booked_seats,
              r.total_trip_fare,
              ROUND(r.total_trip_fare / r.total_seats, 2) AS pooled_fare_per_seat,
              ROUND(r.total_trip_fare / GREATEST((r.total_seats - r.available_seats) + 1, 1), 2) AS next_passenger_effective_split,
              r.status, r.notes, r.created_at,
              lp.location_id AS pickup_location_id, lp.location_name AS pickup_location, lp.zone_type AS pickup_zone,
              ld.location_id AS drop_location_id, ld.location_name AS drop_location, ld.zone_type AS drop_zone,
              d.driver_id, d.user_id AS driver_user_id, u.full_name AS driver_name, u.phone AS driver_phone,
              d.license_number, d.badge_code AS driver_badge, d.experience_years, d.avg_rating AS driver_rating, d.total_trips AS driver_total_trips,
              v.vehicle_id, v.vehicle_number, v.vehicle_model, v.vehicle_type, v.capacity AS vehicle_capacity, v.battery_status
       FROM rides r
       INNER JOIN drivers d ON r.driver_id = d.driver_id
       INNER JOIN users u ON d.user_id = u.user_id
       INNER JOIN vehicles v ON r.vehicle_id = v.vehicle_id
       INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
       INNER JOIN locations ld ON r.drop_location_id = ld.location_id
       WHERE r.ride_id = ?`,
      [rideId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Ride not found.' });
    }

    const ride = rows[0];
    const [reviews] = await pool.execute(
      `SELECT rt.rating_id, rt.rating_value, rt.review_comment, rt.created_at, u.full_name AS student_name
       FROM ratings rt
       INNER JOIN users u ON rt.student_id = u.user_id
       WHERE rt.driver_id = ?
       ORDER BY rt.created_at DESC
       LIMIT 5`,
      [ride.driver_id]
    );

    let passengers = [];
    if (req.user && (req.user.role === 'admin' || req.user.user_id === ride.driver_user_id)) {
      const [pRows] = await pool.execute(
        `SELECT b.booking_id, b.seats_booked, b.fare_amount, b.booking_status, b.booked_at,
                u.full_name AS student_name, u.roll_number AS student_roll_number, u.phone AS student_phone,
                otp.is_verified AS otp_verified, otp.verified_at
         FROM bookings b
         INNER JOIN users u ON b.student_id = u.user_id
         LEFT JOIN otp_verifications otp ON b.booking_id = otp.booking_id
         WHERE b.ride_id = ?
         ORDER BY b.booked_at ASC`,
        [rideId]
      );
      passengers = pRows;
    }

    return res.status(200).json({
      success: true,
      ride,
      driver_reviews: reviews,
      passengers,
    });
  } catch (err) {
    return next(err);
  }
}

async function createRide(req, res, next) {
  try {
    const { pickup_location_id, drop_location_id, departure_time, total_seats, total_trip_fare, notes, vehicle_id } =
      req.body;

    if (!isPositiveInt(pickup_location_id) || !isPositiveInt(drop_location_id)) {
      return res.status(400).json({ success: false, message: 'Valid pickup and destination locations are required.' });
    }
    if (Number(pickup_location_id) === Number(drop_location_id)) {
      return res.status(400).json({ success: false, message: 'Pickup and destination locations must be different.' });
    }
    if (!departure_time) {
      return res.status(400).json({ success: false, message: 'Departure date and time are required.' });
    }

    let driverId = req.user.driver_id;
    if (!driverId && req.user.role === 'admin' && req.body.driver_id) {
      driverId = Number(req.body.driver_id);
    }

    if (!driverId) {
      return res.status(403).json({ success: false, message: 'Only registered drivers can post rides.' });
    }

    const [vehicles] = await pool.execute(
      `SELECT vehicle_id, capacity FROM vehicles
       WHERE driver_id = ? AND is_active = 1 ${vehicle_id ? 'AND vehicle_id = ?' : ''}
       LIMIT 1`,
      vehicle_id ? [driverId, Number(vehicle_id)] : [driverId]
    );

    if (vehicles.length === 0) {
      return res.status(400).json({ success: false, message: 'No active vehicle assigned to this driver.' });
    }

    const selectedVehicle = vehicles[0];
    const seatCount = total_seats ? Number(total_seats) : selectedVehicle.capacity;
    const fare = total_trip_fare ? Number(total_trip_fare) : 40.0;

    if (!Number.isInteger(seatCount) || seatCount < 1 || seatCount > selectedVehicle.capacity) {
      return res.status(400).json({
        success: false,
        message: `Total seats must be between 1 and vehicle capacity (${selectedVehicle.capacity}).`,
      });
    }
    if (Number.isNaN(fare) || fare <= 0) {
      return res.status(400).json({ success: false, message: 'Total trip fare must be greater than zero.' });
    }

    // Format ISO datetime string for MySQL DATETIME
    const formattedDeparture = departure_time.replace('T', ' ').slice(0, 19);

    const [result] = await pool.execute(
      `INSERT INTO rides (driver_id, vehicle_id, pickup_location_id, drop_location_id, departure_time, total_seats, available_seats, total_trip_fare, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)`,
      [
        driverId,
        selectedVehicle.vehicle_id,
        Number(pickup_location_id),
        Number(drop_location_id),
        formattedDeparture,
        seatCount,
        seatCount,
        fare,
        notes ? String(notes).trim().slice(0, 255) : null,
      ]
    );

    const [createdRows] = await pool.execute(
      `SELECT r.*, lp.location_name AS pickup_location, ld.location_name AS drop_location,
              v.vehicle_number, v.vehicle_model
       FROM rides r
       INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
       INNER JOIN locations ld ON r.drop_location_id = ld.location_id
       INNER JOIN vehicles v ON r.vehicle_id = v.vehicle_id
       WHERE r.ride_id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Ride posted successfully.',
      ride: createdRows[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function updateRide(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const rideId = Number(req.params.id);
    if (!isPositiveInt(rideId)) {
      return res.status(400).json({ success: false, message: 'Invalid ride ID.' });
    }

    const { status, notes, departure_time } = req.body;

    await conn.beginTransaction();

    const [rides] = await conn.execute('SELECT * FROM rides WHERE ride_id = ? FOR UPDATE', [rideId]);
    if (rides.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Ride not found.' });
    }

    const ride = rides[0];
    if (req.user.role !== 'admin' && req.user.driver_id !== ride.driver_id) {
      await conn.rollback();
      return res.status(403).json({ success: false, message: 'Not authorized to modify this ride.' });
    }

    if (status === 'completed') {
      await conn.rollback();
      // Delegate completion to sp_complete_ride so fare settlement runs uniformly
      await pool.query('CALL sp_complete_ride(?, ?)', [rideId, ride.driver_id]);
      const [updated] = await pool.execute('SELECT * FROM rides WHERE ride_id = ?', [rideId]);
      return res.status(200).json({
        success: true,
        message: 'Ride completed and fares settled.',
        ride: updated[0],
      });
    }

    if (status === 'cancelled' && ride.status !== 'cancelled') {
      if (ride.status === 'completed') {
        await conn.rollback();
        return res.status(400).json({ success: false, message: 'Completed rides cannot be cancelled.' });
      }
      await conn.execute(
        `UPDATE bookings
         SET booking_status = 'cancelled', cancelled_at = NOW(), cancellation_reason = 'Ride cancelled by driver/admin'
         WHERE ride_id = ? AND booking_status IN ('confirmed', 'boarded')`,
        [rideId]
      );
      await conn.execute(
        `UPDATE payments p
         INNER JOIN bookings b ON p.booking_id = b.booking_id
         SET p.payment_status = 'refunded'
         WHERE b.ride_id = ? AND b.booking_status = 'cancelled'`,
        [rideId]
      );
    }

    const nextStatus = status || ride.status;
    const nextNotes = notes !== undefined ? String(notes).trim().slice(0, 255) : ride.notes;
    const nextDeparture = departure_time ? departure_time.replace('T', ' ').slice(0, 19) : ride.departure_time;

    await conn.execute(
      'UPDATE rides SET status = ?, notes = ?, departure_time = ? WHERE ride_id = ?',
      [nextStatus, nextNotes, nextDeparture, rideId]
    );

    await conn.commit();

    const [updatedRows] = await pool.execute('SELECT * FROM rides WHERE ride_id = ?', [rideId]);
    return res.status(200).json({
      success: true,
      message: 'Ride updated successfully.',
      ride: updatedRows[0],
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function deleteRide(req, res, next) {
  try {
    const rideId = Number(req.params.id);
    if (!isPositiveInt(rideId)) {
      return res.status(400).json({ success: false, message: 'Invalid ride ID.' });
    }

    const [rides] = await pool.execute('SELECT * FROM rides WHERE ride_id = ?', [rideId]);
    if (rides.length === 0) {
      return res.status(404).json({ success: false, message: 'Ride not found.' });
    }

    const ride = rides[0];
    if (req.user.role !== 'admin' && req.user.driver_id !== ride.driver_id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this ride.' });
    }

    const [bookings] = await pool.execute('SELECT COUNT(*) AS cnt FROM bookings WHERE ride_id = ?', [rideId]);
    if (bookings[0].cnt > 0) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete a ride that already has booking records. Cancel the ride instead to preserve referential integrity.',
      });
    }

    await pool.execute('DELETE FROM rides WHERE ride_id = ?', [rideId]);

    return res.status(200).json({
      success: true,
      message: 'Ride deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

async function completeRide(req, res, next) {
  try {
    const rideId = Number(req.params.id);
    if (!isPositiveInt(rideId)) {
      return res.status(400).json({ success: false, message: 'Invalid ride ID.' });
    }

    const [rides] = await pool.execute('SELECT driver_id FROM rides WHERE ride_id = ?', [rideId]);
    if (rides.length === 0) {
      return res.status(404).json({ success: false, message: 'Ride not found.' });
    }

    const targetDriverId = req.user.role === 'admin' ? rides[0].driver_id : req.user.driver_id;
    if (!targetDriverId || targetDriverId !== rides[0].driver_id) {
      return res.status(403).json({ success: false, message: 'Only the assigned driver can complete this ride.' });
    }

    await pool.query('CALL sp_complete_ride(?, ?)', [rideId, targetDriverId]);

    const [updated] = await pool.execute('SELECT * FROM vw_driver_trip_history WHERE ride_id = ?', [rideId]);

    return res.status(200).json({
      success: true,
      message: 'Trip marked as completed and fares settled equally among active passengers.',
      ride: updated[0] || null,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getRides,
  getRideById,
  createRide,
  updateRide,
  deleteRide,
  completeRide,
};
