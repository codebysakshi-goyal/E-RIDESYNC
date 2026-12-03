-- ============================================================================
-- E-RIDESYNC: Stored Procedures
-- File: database/procedures.sql
-- ============================================================================

USE eridesync_db;

DROP PROCEDURE IF EXISTS sp_book_ride;
DROP PROCEDURE IF EXISTS sp_cancel_booking;
DROP PROCEDURE IF EXISTS sp_get_ride_availability;
DROP PROCEDURE IF EXISTS sp_generate_admin_report;
DROP PROCEDURE IF EXISTS sp_complete_ride;

DELIMITER $$

-- ----------------------------------------------------------------------------
-- Procedure 1: Book a ride atomically using ACID Transaction + Row Locking
-- ----------------------------------------------------------------------------
CREATE PROCEDURE sp_book_ride(
  IN p_ride_id INT,
  IN p_student_id INT,
  IN p_seats_booked INT,
  IN p_payment_method VARCHAR(20),
  OUT p_booking_id INT,
  OUT p_otp_code CHAR(4),
  OUT p_fare_amount DECIMAL(8,2)
)
BEGIN
  DECLARE v_avail_seats INT;
  DECLARE v_total_seats INT;
  DECLARE v_total_fare DECIMAL(8,2);
  DECLARE v_ride_status VARCHAR(20);
  DECLARE v_departure DATETIME;
  DECLARE v_driver_user_id INT;
  DECLARE v_existing_active INT DEFAULT 0;
  DECLARE v_pooled_share DECIMAL(8,2);
  DECLARE v_policy_note VARCHAR(255);
  DECLARE v_tx_ref VARCHAR(64);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  IF p_seats_booked IS NULL OR p_seats_booked < 1 OR p_seats_booked > 4 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Seats booked must be between 1 and 4.';
  END IF;

  START TRANSACTION;

  -- Lock the ride row to prevent concurrent overbooking (lost update anomaly)
  SELECT r.available_seats, r.total_seats, r.total_trip_fare, r.status, r.departure_time, d.user_id
  INTO v_avail_seats, v_total_seats, v_total_fare, v_ride_status, v_departure, v_driver_user_id
  FROM rides r
  INNER JOIN drivers d ON r.driver_id = d.driver_id
  WHERE r.ride_id = p_ride_id
  FOR UPDATE;

  IF v_ride_status IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Ride not found.';
  END IF;

  IF v_ride_status <> 'scheduled' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Ride is no longer open for booking.';
  END IF;

  IF v_driver_user_id = p_student_id THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Driver cannot book their own ride.';
  END IF;

  SELECT COUNT(*) INTO v_existing_active
  FROM bookings
  WHERE ride_id = p_ride_id
    AND student_id = p_student_id
    AND booking_status IN ('confirmed', 'boarded');

  IF v_existing_active > 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'You already have an active booking on this ride.';
  END IF;

  IF v_avail_seats < p_seats_booked THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Insufficient seats available. Another passenger may have booked the last seat.';
  END IF;

  SET v_pooled_share = ROUND(v_total_fare / v_total_seats, 2);
  SET p_fare_amount = ROUND(v_pooled_share * p_seats_booked, 2);
  SET v_policy_note = CONCAT(
    'Pooled estimate: Rs.', v_pooled_share, '/seat at full ', v_total_seats,
    '-seat pool (Rs.', v_total_fare, ' total fare split equally; adjusted if ride departs partially filled).'
  );

  -- Insert booking (Trigger trg_booking_after_insert decrements available_seats)
  INSERT INTO bookings (ride_id, student_id, seats_booked, fare_amount, fare_policy_note, booking_status)
  VALUES (p_ride_id, p_student_id, p_seats_booked, p_fare_amount, v_policy_note, 'confirmed');

  SET p_booking_id = LAST_INSERT_ID();
  SET p_otp_code = LPAD(FLOOR(1000 + (RAND() * 9000)), 4, '0');
  SET v_tx_ref = CONCAT('ERS-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', p_booking_id, '-', LPAD(FLOOR(RAND() * 10000), 4, '0'));

  INSERT INTO otp_verifications (booking_id, otp_code, is_verified, expires_at)
  VALUES (p_booking_id, p_otp_code, 0, DATE_ADD(v_departure, INTERVAL 4 HOUR));

  INSERT INTO payments (booking_id, user_id, amount, payment_method, payment_status, transaction_ref, paid_at)
  VALUES (
    p_booking_id,
    p_student_id,
    p_fare_amount,
    COALESCE(NULLIF(p_payment_method, ''), 'campus_wallet'),
    'paid',
    v_tx_ref,
    NOW()
  );

  COMMIT;
END$$

-- ----------------------------------------------------------------------------
-- Procedure 2: Cancel a booking atomically and restore seats via Trigger
-- ----------------------------------------------------------------------------
CREATE PROCEDURE sp_cancel_booking(
  IN p_booking_id INT,
  IN p_user_id INT,
  IN p_user_role VARCHAR(20),
  IN p_reason VARCHAR(255)
)
BEGIN
  DECLARE v_student_id INT;
  DECLARE v_ride_id INT;
  DECLARE v_status VARCHAR(20);
  DECLARE v_ride_status VARCHAR(20);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT b.student_id, b.ride_id, b.booking_status, r.status
  INTO v_student_id, v_ride_id, v_status, v_ride_status
  FROM bookings b
  INNER JOIN rides r ON b.ride_id = r.ride_id
  WHERE b.booking_id = p_booking_id
  FOR UPDATE;

  IF v_status IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Booking not found.';
  END IF;

  IF p_user_role <> 'admin' AND v_student_id <> p_user_id THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Not authorized to cancel this booking.';
  END IF;

  IF v_status NOT IN ('confirmed') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Only confirmed bookings (prior to boarding/completion) can be cancelled.';
  END IF;

  IF v_ride_status IN ('completed', 'cancelled') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Cannot cancel a booking for a completed or cancelled ride.';
  END IF;

  -- Updating status to cancelled fires trg_booking_after_cancel to restore seats
  UPDATE bookings
  SET booking_status = 'cancelled',
      cancelled_at = NOW(),
      cancellation_reason = COALESCE(NULLIF(p_reason, ''), 'Cancelled by user')
  WHERE booking_id = p_booking_id;

  UPDATE payments
  SET payment_status = 'refunded'
  WHERE booking_id = p_booking_id;

  COMMIT;
END$$

-- ----------------------------------------------------------------------------
-- Procedure 3: Search available rides by pickup, drop, date, and min seats
-- ----------------------------------------------------------------------------
CREATE PROCEDURE sp_get_ride_availability(
  IN p_pickup_id INT,
  IN p_drop_id INT,
  IN p_ride_date DATE,
  IN p_min_seats INT
)
BEGIN
  SELECT *
  FROM vw_available_rides
  WHERE (p_pickup_id IS NULL OR pickup_location_id = p_pickup_id)
    AND (p_drop_id IS NULL OR drop_location_id = p_drop_id)
    AND (p_ride_date IS NULL OR DATE(departure_time) = p_ride_date)
    AND (p_min_seats IS NULL OR available_seats >= p_min_seats)
  ORDER BY departure_time ASC;
END$$

-- ----------------------------------------------------------------------------
-- Procedure 4: Complete a ride, settle equal fare split across active seats
-- ----------------------------------------------------------------------------
CREATE PROCEDURE sp_complete_ride(
  IN p_ride_id INT,
  IN p_driver_id INT
)
BEGIN
  DECLARE v_owner_driver_id INT;
  DECLARE v_status VARCHAR(20);
  DECLARE v_total_fare DECIMAL(8,2);
  DECLARE v_total_seats INT;
  DECLARE v_occupied_seats INT DEFAULT 0;
  DECLARE v_final_per_seat DECIMAL(8,2);
  DECLARE v_final_note VARCHAR(255);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT driver_id, status, total_trip_fare, total_seats
  INTO v_owner_driver_id, v_status, v_total_fare, v_total_seats
  FROM rides
  WHERE ride_id = p_ride_id
  FOR UPDATE;

  IF v_status IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Ride not found.';
  END IF;

  IF v_owner_driver_id <> p_driver_id THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Only the assigned driver can complete this ride.';
  END IF;

  IF v_status NOT IN ('scheduled', 'in_progress') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Ride is already completed or cancelled.';
  END IF;

  SELECT COALESCE(SUM(seats_booked), 0) INTO v_occupied_seats
  FROM bookings
  WHERE ride_id = p_ride_id
    AND booking_status IN ('confirmed', 'boarded');

  IF v_occupied_seats > 0 THEN
    SET v_final_per_seat = ROUND(v_total_fare / v_occupied_seats, 2);
    IF v_occupied_seats = v_total_seats THEN
      SET v_final_note = CONCAT('Full pool settled (', v_occupied_seats, '/', v_total_seats, ' seats): Rs.', v_final_per_seat, '/seat of Rs.', v_total_fare, ' total fare.');
    ELSE
      SET v_final_note = CONCAT('Partial pool settled (', v_occupied_seats, '/', v_total_seats, ' seats): Rs.', v_final_per_seat, '/seat equal split of Rs.', v_total_fare, ' total fare.');
    END IF;

    UPDATE bookings
    SET booking_status = 'completed',
        fare_amount = ROUND(v_final_per_seat * seats_booked, 2),
        fare_policy_note = v_final_note
    WHERE ride_id = p_ride_id
      AND booking_status IN ('confirmed', 'boarded');

    UPDATE payments p
    INNER JOIN bookings b ON p.booking_id = b.booking_id
    SET p.amount = b.fare_amount,
        p.payment_status = IF(v_occupied_seats < v_total_seats, 'adjusted', 'paid'),
        p.paid_at = COALESCE(p.paid_at, NOW())
    WHERE b.ride_id = p_ride_id
      AND b.booking_status = 'completed';
  END IF;

  UPDATE rides
  SET status = 'completed'
  WHERE ride_id = p_ride_id;

  UPDATE drivers
  SET total_trips = total_trips + 1
  WHERE driver_id = p_driver_id;

  COMMIT;
END$$

-- ----------------------------------------------------------------------------
-- Procedure 5: Generate comprehensive Admin KPI & Campus Traffic Reports
-- ----------------------------------------------------------------------------
CREATE PROCEDURE sp_generate_admin_report()
BEGIN
  -- 1. System-wide KPI aggregates
  SELECT
    (SELECT COUNT(*) FROM users WHERE role = 'student') AS total_students,
    (SELECT COUNT(*) FROM drivers) AS total_drivers,
    (SELECT COUNT(*) FROM vehicles) AS total_vehicles,
    (SELECT COUNT(*) FROM rides) AS total_rides,
    (SELECT COUNT(*) FROM rides WHERE status IN ('scheduled', 'in_progress')) AS active_rides,
    (SELECT COUNT(*) FROM rides WHERE status = 'completed') AS completed_rides,
    (SELECT COUNT(*) FROM bookings) AS total_bookings,
    (SELECT COUNT(*) FROM bookings WHERE booking_status = 'cancelled') AS cancelled_bookings,
    (SELECT COALESCE(SUM(amount), 0.00) FROM payments WHERE payment_status IN ('paid', 'adjusted')) AS total_revenue,
    (SELECT COALESCE(ROUND(AVG(rating_value), 2), 0.00) FROM ratings) AS overall_avg_rating;

  -- 2. Popular pickup locations using GROUP BY, COUNT, SUM, AVG, MIN, MAX, HAVING
  SELECT
    lp.location_id,
    lp.location_name,
    lp.zone_type,
    COUNT(DISTINCT r.ride_id) AS ride_count,
    COUNT(b.booking_id) AS booking_count,
    COALESCE(SUM(CASE WHEN b.booking_status <> 'cancelled' THEN b.seats_booked ELSE 0 END), 0) AS seats_filled,
    COALESCE(MIN(b.fare_amount), 0.00) AS min_fare,
    COALESCE(MAX(b.fare_amount), 0.00) AS max_fare,
    COALESCE(ROUND(AVG(b.fare_amount), 2), 0.00) AS avg_fare,
    COALESCE(SUM(CASE WHEN b.booking_status IN ('confirmed', 'boarded', 'completed') THEN b.fare_amount ELSE 0 END), 0.00) AS revenue
  FROM locations lp
  INNER JOIN rides r ON lp.location_id = r.pickup_location_id
  LEFT JOIN bookings b ON r.ride_id = b.ride_id
  GROUP BY lp.location_id, lp.location_name, lp.zone_type
  HAVING COUNT(DISTINCT r.ride_id) >= 1
  ORDER BY ride_count DESC, seats_filled DESC;
END$$

DELIMITER ;
