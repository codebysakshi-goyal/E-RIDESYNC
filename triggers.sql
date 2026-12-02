-- ============================================================================
-- E-RIDESYNC: SQL Triggers
-- File: database/triggers.sql
-- ============================================================================

USE eridesync_db;

DROP TRIGGER IF EXISTS trg_booking_after_insert;
DROP TRIGGER IF EXISTS trg_booking_after_cancel;
DROP TRIGGER IF EXISTS trg_rides_before_insert_seats;
DROP TRIGGER IF EXISTS trg_rides_before_update_seats;
DROP TRIGGER IF EXISTS trg_rating_after_insert;

DELIMITER $$

-- ----------------------------------------------------------------------------
-- Trigger 1: After a successful booking, automatically decrease available_seats
-- ----------------------------------------------------------------------------
CREATE TRIGGER trg_booking_after_insert
AFTER INSERT ON bookings
FOR EACH ROW
BEGIN
  IF NEW.booking_status IN ('confirmed', 'boarded') THEN
    UPDATE rides
    SET available_seats = available_seats - NEW.seats_booked
    WHERE ride_id = NEW.ride_id;
  END IF;
END$$

-- ----------------------------------------------------------------------------
-- Trigger 2: After booking cancellation, automatically restore available_seats
-- ----------------------------------------------------------------------------
CREATE TRIGGER trg_booking_after_cancel
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
  IF OLD.booking_status IN ('confirmed', 'boarded')
     AND NEW.booking_status = 'cancelled' THEN
    UPDATE rides
    SET available_seats = available_seats + OLD.seats_booked
    WHERE ride_id = NEW.ride_id;
  END IF;
END$$

-- ----------------------------------------------------------------------------
-- Trigger 3a: Before inserting a ride, validate seats against vehicle capacity
-- ----------------------------------------------------------------------------
CREATE TRIGGER trg_rides_before_insert_seats
BEFORE INSERT ON rides
FOR EACH ROW
BEGIN
  DECLARE v_capacity INT;

  SELECT capacity INTO v_capacity
  FROM vehicles
  WHERE vehicle_id = NEW.vehicle_id;

  IF v_capacity IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Referenced vehicle does not exist.';
  END IF;

  IF NEW.total_seats <= 0 OR NEW.total_seats > v_capacity THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Ride total_seats must be between 1 and vehicle capacity.';
  END IF;

  IF NEW.available_seats < 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Available seats cannot be negative.';
  END IF;

  IF NEW.available_seats > v_capacity OR NEW.available_seats > NEW.total_seats THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Available seats cannot exceed vehicle capacity or total ride seats.';
  END IF;
END$$

-- ----------------------------------------------------------------------------
-- Trigger 3b: Before updating a ride, prevent negative seats or exceeding capacity
-- ----------------------------------------------------------------------------
CREATE TRIGGER trg_rides_before_update_seats
BEFORE UPDATE ON rides
FOR EACH ROW
BEGIN
  DECLARE v_capacity INT;

  SELECT capacity INTO v_capacity
  FROM vehicles
  WHERE vehicle_id = NEW.vehicle_id;

  IF NEW.available_seats < 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Overbooking blocked: available_seats cannot become negative.';
  END IF;

  IF NEW.available_seats > v_capacity THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Seat integrity error: available_seats cannot exceed vehicle capacity.';
  END IF;

  IF NEW.available_seats > NEW.total_seats THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Seat integrity error: available_seats cannot exceed total_seats.';
  END IF;
END$$

-- ----------------------------------------------------------------------------
-- Trigger 4: Automatically recalculate driver avg_rating after a new rating
-- ----------------------------------------------------------------------------
CREATE TRIGGER trg_rating_after_insert
AFTER INSERT ON ratings
FOR EACH ROW
BEGIN
  UPDATE drivers
  SET avg_rating = (
    SELECT COALESCE(ROUND(AVG(rating_value), 2), 5.00)
    FROM ratings
    WHERE driver_id = NEW.driver_id
  )
  WHERE driver_id = NEW.driver_id;
END$$

DELIMITER ;
