-- ============================================================================
-- E-RIDESYNC: Intelligent Campus E-Ride Pooling & Management System
-- Thapar Institute of Engineering and Technology (TIET)
-- MCA DBMS Lab Evaluation Project
-- Authors: Sakshi Goyal (2026010102) & Shreeya Bhatia (2026010111)
-- File: database/schema.sql (3NF Normalized Relational Schema - 9 Tables)
-- ============================================================================

DROP DATABASE IF EXISTS eridesync_db;
CREATE DATABASE eridesync_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE eridesync_db;

-- ----------------------------------------------------------------------------
-- 1. USERS: Stores all authenticated actors (students, drivers, admins)
--    Normalized to 3NF: all attributes depend strictly on user_id.
-- ----------------------------------------------------------------------------
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  roll_number VARCHAR(30) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'driver', 'admin') NOT NULL DEFAULT 'student',
  department VARCHAR(80) NOT NULL DEFAULT 'MCA',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_roll_number UNIQUE (roll_number),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT chk_users_active CHECK (is_active IN (0, 1))
) ENGINE=InnoDB;

CREATE INDEX idx_users_role ON users(role);

-- ----------------------------------------------------------------------------
-- 2. DRIVERS: Driver-specific credentials and aggregate metrics (1:1 with users)
--    Separated from users to eliminate NULLs for students/admins (3NF).
-- ----------------------------------------------------------------------------
CREATE TABLE drivers (
  driver_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  license_number VARCHAR(50) NOT NULL,
  badge_code VARCHAR(30) NOT NULL,
  experience_years INT NOT NULL DEFAULT 1,
  verification_status ENUM('verified', 'pending', 'suspended') NOT NULL DEFAULT 'verified',
  avg_rating DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  total_trips INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_drivers_user UNIQUE (user_id),
  CONSTRAINT uq_drivers_license UNIQUE (license_number),
  CONSTRAINT uq_drivers_badge UNIQUE (badge_code),
  CONSTRAINT chk_drivers_exp CHECK (experience_years >= 0),
  CONSTRAINT chk_drivers_rating CHECK (avg_rating >= 0.00 AND avg_rating <= 5.00),
  CONSTRAINT fk_drivers_user FOREIGN KEY (user_id)
    REFERENCES users(user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. VEHICLES: Electric campus shuttles/e-carts assigned to drivers
--    Separated from drivers/rides to prevent update anomalies on capacity.
-- ----------------------------------------------------------------------------
CREATE TABLE vehicles (
  vehicle_id INT AUTO_INCREMENT PRIMARY KEY,
  driver_id INT NOT NULL,
  vehicle_number VARCHAR(30) NOT NULL,
  vehicle_model VARCHAR(100) NOT NULL,
  vehicle_type ENUM('e-rickshaw', 'e-shuttle', 'e-buggy') NOT NULL DEFAULT 'e-rickshaw',
  capacity INT NOT NULL DEFAULT 4,
  battery_status ENUM('full', 'good', 'charging', 'maintenance') NOT NULL DEFAULT 'good',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_vehicles_number UNIQUE (vehicle_number),
  CONSTRAINT chk_vehicles_capacity CHECK (capacity >= 1 AND capacity <= 12),
  CONSTRAINT fk_vehicles_driver FOREIGN KEY (driver_id)
    REFERENCES drivers(driver_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_vehicles_driver ON vehicles(driver_id);

-- ----------------------------------------------------------------------------
-- 4. LOCATIONS: Predefined TIET campus pickup & drop hubs (25 locations)
--    Normalized lookup table avoids string duplication across rides.
-- ----------------------------------------------------------------------------
CREATE TABLE locations (
  location_id INT AUTO_INCREMENT PRIMARY KEY,
  location_name VARCHAR(80) NOT NULL,
  location_code VARCHAR(20) NOT NULL,
  zone_type ENUM('hostel', 'academic', 'facility', 'gate') NOT NULL,
  description VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT uq_locations_name UNIQUE (location_name),
  CONSTRAINT uq_locations_code UNIQUE (location_code)
) ENGINE=InnoDB;

CREATE INDEX idx_locations_zone ON locations(zone_type);

-- ----------------------------------------------------------------------------
-- 5. RIDES: Scheduled campus pooled trips posted by drivers
-- ----------------------------------------------------------------------------
CREATE TABLE rides (
  ride_id INT AUTO_INCREMENT PRIMARY KEY,
  driver_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  pickup_location_id INT NOT NULL,
  drop_location_id INT NOT NULL,
  departure_time DATETIME NOT NULL,
  total_seats INT NOT NULL DEFAULT 4,
  available_seats INT NOT NULL DEFAULT 4,
  total_trip_fare DECIMAL(8,2) NOT NULL DEFAULT 40.00,
  status ENUM('scheduled', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
  notes VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_rides_locations CHECK (pickup_location_id <> drop_location_id),
  CONSTRAINT chk_rides_total_seats CHECK (total_seats >= 1 AND total_seats <= 12),
  CONSTRAINT chk_rides_avail_seats CHECK (available_seats >= 0 AND available_seats <= total_seats),
  CONSTRAINT chk_rides_fare CHECK (total_trip_fare > 0),
  CONSTRAINT fk_rides_driver FOREIGN KEY (driver_id)
    REFERENCES drivers(driver_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_rides_vehicle FOREIGN KEY (vehicle_id)
    REFERENCES vehicles(vehicle_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_rides_pickup FOREIGN KEY (pickup_location_id)
    REFERENCES locations(location_id)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT,
  CONSTRAINT fk_rides_drop FOREIGN KEY (drop_location_id)
    REFERENCES locations(location_id)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT
) ENGINE=InnoDB;

CREATE INDEX idx_rides_search ON rides(pickup_location_id, drop_location_id, departure_time, status);
CREATE INDEX idx_rides_driver_status ON rides(driver_id, status);

-- ----------------------------------------------------------------------------
-- 6. BOOKINGS: Seat reservations made by students on rides
-- ----------------------------------------------------------------------------
CREATE TABLE bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  ride_id INT NOT NULL,
  student_id INT NOT NULL,
  seats_booked INT NOT NULL DEFAULT 1,
  fare_amount DECIMAL(8,2) NOT NULL,
  fare_policy_note VARCHAR(255) NOT NULL,
  booking_status ENUM('confirmed', 'boarded', 'completed', 'cancelled') NOT NULL DEFAULT 'confirmed',
  booked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cancelled_at TIMESTAMP NULL,
  cancellation_reason VARCHAR(255) NULL,
  CONSTRAINT chk_bookings_seats CHECK (seats_booked >= 1 AND seats_booked <= 4),
  CONSTRAINT chk_bookings_fare CHECK (fare_amount >= 0),
  CONSTRAINT fk_bookings_ride FOREIGN KEY (ride_id)
    REFERENCES rides(ride_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_bookings_student FOREIGN KEY (student_id)
    REFERENCES users(user_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_bookings_student ON bookings(student_id, booking_status);
CREATE INDEX idx_bookings_ride ON bookings(ride_id, booking_status);

-- ----------------------------------------------------------------------------
-- 7. PAYMENTS: Financial records linked 1:1 with bookings
-- ----------------------------------------------------------------------------
CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(8,2) NOT NULL,
  payment_method ENUM('campus_wallet', 'upi', 'cash') NOT NULL DEFAULT 'campus_wallet',
  payment_status ENUM('pending', 'paid', 'refunded', 'adjusted') NOT NULL DEFAULT 'pending',
  transaction_ref VARCHAR(64) NOT NULL,
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_payments_booking UNIQUE (booking_id),
  CONSTRAINT uq_payments_txref UNIQUE (transaction_ref),
  CONSTRAINT chk_payments_amount CHECK (amount >= 0),
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id)
    REFERENCES bookings(booking_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_payments_user FOREIGN KEY (user_id)
    REFERENCES users(user_id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_payments_status ON payments(payment_status);

-- ----------------------------------------------------------------------------
-- 8. OTP_VERIFICATIONS: 4-digit boarding OTP tokens linked 1:1 with bookings
-- ----------------------------------------------------------------------------
CREATE TABLE otp_verifications (
  otp_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  otp_code CHAR(4) NOT NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  verified_by_driver_id INT NULL,
  verified_at TIMESTAMP NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_otp_booking UNIQUE (booking_id),
  CONSTRAINT chk_otp_verified CHECK (is_verified IN (0, 1)),
  CONSTRAINT chk_otp_digits CHECK (otp_code REGEXP '^[0-9]{4}$'),
  CONSTRAINT fk_otp_booking FOREIGN KEY (booking_id)
    REFERENCES bookings(booking_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_otp_driver FOREIGN KEY (verified_by_driver_id)
    REFERENCES drivers(driver_id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. RATINGS: Post-trip driver feedback from students (1:1 with completed booking)
-- ----------------------------------------------------------------------------
CREATE TABLE ratings (
  rating_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  ride_id INT NOT NULL,
  student_id INT NOT NULL,
  driver_id INT NOT NULL,
  rating_value INT NOT NULL,
  review_comment VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_ratings_booking UNIQUE (booking_id),
  CONSTRAINT chk_ratings_value CHECK (rating_value BETWEEN 1 AND 5),
  CONSTRAINT fk_ratings_booking FOREIGN KEY (booking_id)
    REFERENCES bookings(booking_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_ratings_ride FOREIGN KEY (ride_id)
    REFERENCES rides(ride_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_ratings_student FOREIGN KEY (student_id)
    REFERENCES users(user_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_ratings_driver FOREIGN KEY (driver_id)
    REFERENCES drivers(driver_id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_ratings_driver ON ratings(driver_id);
