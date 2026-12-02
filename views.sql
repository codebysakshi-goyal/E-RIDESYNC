-- ============================================================================
-- E-RIDESYNC: Database Views
-- File: database/views.sql
-- ============================================================================

USE eridesync_db;

-- ----------------------------------------------------------------------------
-- View 1: Available Rides (used for Ride Search & Student Dashboard)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_available_rides AS
SELECT
  r.ride_id,
  r.departure_time,
  r.total_seats,
  r.available_seats,
  (r.total_seats - r.available_seats) AS booked_seats,
  r.total_trip_fare,
  ROUND(r.total_trip_fare / r.total_seats, 2) AS pooled_fare_per_seat,
  ROUND(
    r.total_trip_fare / GREATEST((r.total_seats - r.available_seats) + 1, 1),
    2
  ) AS next_passenger_effective_split,
  r.status,
  r.notes,
  lp.location_id AS pickup_location_id,
  lp.location_name AS pickup_location,
  lp.zone_type AS pickup_zone,
  ld.location_id AS drop_location_id,
  ld.location_name AS drop_location,
  ld.zone_type AS drop_zone,
  d.driver_id,
  u.full_name AS driver_name,
  u.phone AS driver_phone,
  d.badge_code AS driver_badge,
  d.avg_rating AS driver_rating,
  d.total_trips AS driver_total_trips,
  v.vehicle_id,
  v.vehicle_number,
  v.vehicle_model,
  v.vehicle_type,
  v.capacity AS vehicle_capacity,
  v.battery_status
FROM rides r
INNER JOIN drivers d ON r.driver_id = d.driver_id
INNER JOIN users u ON d.user_id = u.user_id
INNER JOIN vehicles v ON r.vehicle_id = v.vehicle_id
INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
INNER JOIN locations ld ON r.drop_location_id = ld.location_id
WHERE r.status = 'scheduled'
  AND r.available_seats > 0;

-- ----------------------------------------------------------------------------
-- View 2: Student Booking History (consolidated multi-table join view)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_student_booking_history AS
SELECT
  b.booking_id,
  b.student_id,
  stu.full_name AS student_name,
  stu.roll_number AS student_roll_number,
  b.ride_id,
  r.departure_time,
  r.status AS ride_status,
  r.total_seats,
  r.available_seats,
  r.total_trip_fare,
  lp.location_name AS pickup_location,
  ld.location_name AS drop_location,
  b.seats_booked,
  b.fare_amount,
  b.fare_policy_note,
  b.booking_status,
  b.booked_at,
  b.cancelled_at,
  b.cancellation_reason,
  p.payment_id,
  p.amount AS paid_amount,
  p.payment_method,
  p.payment_status,
  p.transaction_ref,
  otp.otp_code,
  otp.is_verified AS otp_verified,
  otp.verified_at AS otp_verified_at,
  drv.driver_id,
  du.full_name AS driver_name,
  drv.avg_rating AS driver_rating,
  v.vehicle_number,
  v.vehicle_model,
  rt.rating_id,
  rt.rating_value,
  rt.review_comment
FROM bookings b
INNER JOIN users stu ON b.student_id = stu.user_id
INNER JOIN rides r ON b.ride_id = r.ride_id
INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
INNER JOIN locations ld ON r.drop_location_id = ld.location_id
INNER JOIN drivers drv ON r.driver_id = drv.driver_id
INNER JOIN users du ON drv.user_id = du.user_id
INNER JOIN vehicles v ON r.vehicle_id = v.vehicle_id
LEFT JOIN payments p ON b.booking_id = p.booking_id
LEFT JOIN otp_verifications otp ON b.booking_id = otp.booking_id
LEFT JOIN ratings rt ON b.booking_id = rt.booking_id;

-- ----------------------------------------------------------------------------
-- View 3: Driver Trip History & Earnings Summary
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_driver_trip_history AS
SELECT
  r.ride_id,
  r.driver_id,
  du.user_id AS driver_user_id,
  du.full_name AS driver_name,
  d.badge_code,
  d.avg_rating,
  v.vehicle_number,
  v.vehicle_model,
  lp.location_name AS pickup_location,
  ld.location_name AS drop_location,
  r.departure_time,
  r.total_seats,
  r.available_seats,
  (r.total_seats - r.available_seats) AS occupied_seats,
  r.total_trip_fare,
  r.status AS ride_status,
  COUNT(CASE WHEN b.booking_status IN ('confirmed', 'boarded', 'completed') THEN 1 END) AS active_bookings,
  COALESCE(SUM(CASE WHEN b.booking_status IN ('confirmed', 'boarded', 'completed') THEN b.fare_amount ELSE 0 END), 0.00) AS collected_fare,
  ROUND(AVG(rt.rating_value), 2) AS trip_avg_rating
FROM rides r
INNER JOIN drivers d ON r.driver_id = d.driver_id
INNER JOIN users du ON d.user_id = du.user_id
INNER JOIN vehicles v ON r.vehicle_id = v.vehicle_id
INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
INNER JOIN locations ld ON r.drop_location_id = ld.location_id
LEFT JOIN bookings b ON r.ride_id = b.ride_id
LEFT JOIN ratings rt ON b.booking_id = rt.booking_id
GROUP BY
  r.ride_id, r.driver_id, du.user_id, du.full_name, d.badge_code, d.avg_rating,
  v.vehicle_number, v.vehicle_model, lp.location_name, ld.location_name,
  r.departure_time, r.total_seats, r.available_seats, r.total_trip_fare, r.status;

-- ----------------------------------------------------------------------------
-- View 4: Admin Campus Traffic & Route Performance Report
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_admin_reports AS
SELECT
  lp.location_id AS pickup_location_id,
  lp.location_name AS pickup_location,
  lp.zone_type AS pickup_zone,
  COUNT(DISTINCT r.ride_id) AS total_rides_originated,
  COUNT(DISTINCT CASE WHEN r.status = 'completed' THEN r.ride_id END) AS completed_rides,
  COUNT(DISTINCT CASE WHEN r.status IN ('scheduled', 'in_progress') THEN r.ride_id END) AS active_rides,
  COUNT(b.booking_id) AS total_bookings,
  COALESCE(SUM(CASE WHEN b.booking_status <> 'cancelled' THEN b.seats_booked ELSE 0 END), 0) AS total_passengers_served,
  COALESCE(SUM(CASE WHEN b.booking_status IN ('confirmed', 'boarded', 'completed') THEN b.fare_amount ELSE 0 END), 0.00) AS total_revenue,
  ROUND(AVG(rt.rating_value), 2) AS avg_route_rating
FROM locations lp
LEFT JOIN rides r ON lp.location_id = r.pickup_location_id
LEFT JOIN bookings b ON r.ride_id = b.ride_id
LEFT JOIN ratings rt ON b.booking_id = rt.booking_id
GROUP BY lp.location_id, lp.location_name, lp.zone_type;
