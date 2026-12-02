const { pool } = require('../config/db');

async function getDashboard(req, res, next) {
  try {
    const [reportSets] = await pool.query('CALL sp_generate_admin_report()');
    const summary = reportSets[0]?.[0] || {};
    const popularPickups = reportSets[1] || [];

    const [recentRides] = await pool.execute(
      `SELECT * FROM vw_driver_trip_history
       ORDER BY departure_time DESC
       LIMIT 12`
    );

    const [recentBookings] = await pool.execute(
      `SELECT * FROM vw_student_booking_history
       ORDER BY booked_at DESC
       LIMIT 12`
    );

    const [drivers] = await pool.execute(
      `SELECT d.driver_id, u.full_name, u.roll_number, u.phone, d.license_number, d.badge_code,
              d.verification_status, d.avg_rating, d.total_trips,
              v.vehicle_number, v.vehicle_model, v.capacity, v.battery_status
       FROM drivers d
       INNER JOIN users u ON d.user_id = u.user_id
       LEFT JOIN vehicles v ON d.driver_id = v.driver_id
       ORDER BY d.avg_rating DESC`
    );

    return res.status(200).json({
      success: true,
      summary,
      popular_pickups: popularPickups,
      recent_rides: recentRides,
      recent_bookings: recentBookings,
      drivers,
    });
  } catch (err) {
    return next(err);
  }
}

async function getReports(req, res, next) {
  try {
    // 1. View: vw_admin_reports (Campus traffic across all 25 locations)
    const [trafficView] = await pool.execute(
      'SELECT * FROM vw_admin_reports ORDER BY total_rides_originated DESC, pickup_location ASC'
    );

    // 2. INNER JOIN: Consolidated trip receipts across 7 tables
    const [innerJoinReceipts] = await pool.execute(
      `SELECT b.booking_id, stu.full_name AS student_name, stu.roll_number,
              lp.location_name AS pickup_location, ld.location_name AS drop_location,
              du.full_name AS driver_name, v.vehicle_number,
              b.seats_booked, b.fare_amount, p.payment_method, p.payment_status, p.transaction_ref,
              b.booking_status, r.departure_time
       FROM bookings b
       INNER JOIN users stu ON b.student_id = stu.user_id
       INNER JOIN rides r ON b.ride_id = r.ride_id
       INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
       INNER JOIN locations ld ON r.drop_location_id = ld.location_id
       INNER JOIN drivers drv ON r.driver_id = drv.driver_id
       INNER JOIN users du ON drv.user_id = du.user_id
       INNER JOIN vehicles v ON r.vehicle_id = v.vehicle_id
       INNER JOIN payments p ON b.booking_id = p.booking_id
       ORDER BY b.booked_at DESC
       LIMIT 15`
    );

    // 3. LEFT JOIN: All campus locations including zero-ride stops
    const [leftJoinLocations] = await pool.execute(
      `SELECT l.location_id, l.location_name, l.zone_type,
              COUNT(r.ride_id) AS outgoing_rides,
              COALESCE(SUM(r.total_seats - r.available_seats), 0) AS seats_booked_from_here
       FROM locations l
       LEFT JOIN rides r ON l.location_id = r.pickup_location_id
       GROUP BY l.location_id, l.location_name, l.zone_type
       ORDER BY outgoing_rides DESC, l.location_name ASC`
    );

    // 4. RIGHT JOIN: All rides right-joined from bookings to show rides with & without bookings
    const [rightJoinRides] = await pool.execute(
      `SELECT r.ride_id, lp.location_name AS pickup_location, ld.location_name AS drop_location,
              r.status AS ride_status, r.available_seats, r.total_seats,
              COUNT(b.booking_id) AS booking_records,
              COALESCE(SUM(CASE WHEN b.booking_status <> 'cancelled' THEN b.fare_amount ELSE 0 END), 0.00) AS active_fare_sum
       FROM bookings b
       RIGHT JOIN rides r ON b.ride_id = r.ride_id
       INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
       INNER JOIN locations ld ON r.drop_location_id = ld.location_id
       GROUP BY r.ride_id, lp.location_name, ld.location_name, r.status, r.available_seats, r.total_seats
       ORDER BY r.ride_id ASC`
    );

    // 5. GROUP BY + HAVING + Aggregates: Driver performance summary
    const [driverStats] = await pool.execute(
      `SELECT d.driver_id, du.full_name AS driver_name, d.badge_code,
              COUNT(DISTINCT r.ride_id) AS rides_posted,
              COUNT(b.booking_id) AS total_bookings_handled,
              COALESCE(SUM(CASE WHEN b.booking_status IN ('confirmed', 'boarded', 'completed') THEN b.fare_amount ELSE 0 END), 0.00) AS gross_revenue,
              COALESCE(MIN(rt.rating_value), 0) AS min_rating,
              COALESCE(MAX(rt.rating_value), 0) AS max_rating,
              ROUND(COALESCE(AVG(rt.rating_value), d.avg_rating), 2) AS avg_rating
       FROM drivers d
       INNER JOIN users du ON d.user_id = du.user_id
       LEFT JOIN rides r ON d.driver_id = r.driver_id
       LEFT JOIN bookings b ON r.ride_id = b.ride_id
       LEFT JOIN ratings rt ON b.booking_id = rt.booking_id
       GROUP BY d.driver_id, du.full_name, d.badge_code, d.avg_rating
       HAVING COUNT(DISTINCT r.ride_id) >= 1
       ORDER BY gross_revenue DESC`
    );

    return res.status(200).json({
      success: true,
      campus_traffic_view: trafficView,
      inner_join_receipts: innerJoinReceipts,
      left_join_locations: leftJoinLocations,
      right_join_rides: rightJoinRides,
      driver_aggregate_stats: driverStats,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboard, getReports };
