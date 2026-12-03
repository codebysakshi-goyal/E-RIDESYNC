-- ============================================================================
-- E-RIDESYNC: Seed Data for Demonstration & Evaluation
-- File: database/seed.sql
--
-- Demo Login Credentials:
--   Student 1: Roll Number = 2026010102 | Password = Student@123 (Sakshi Goyal)
--   Student 2: Roll Number = 2026010111 | Password = Student@123 (Shreeya Bhatia)
--   Driver 1:  Roll Number = DRV-101    | Password = Driver@123  (Rajesh Kumar)
--   Admin:     Roll Number = ADMIN-001  | Password = Admin@123   (Campus Transport Admin)
-- ============================================================================

USE eridesync_db;

-- Disable safe updates temporarily for clean seeding
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE ratings;
TRUNCATE TABLE otp_verifications;
TRUNCATE TABLE payments;
TRUNCATE TABLE bookings;
TRUNCATE TABLE rides;
TRUNCATE TABLE vehicles;
TRUNCATE TABLE drivers;
TRUNCATE TABLE locations;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. CAMPUS LOCATIONS (25 Predefined TIET Campus Locations)
-- ----------------------------------------------------------------------------
INSERT INTO locations (location_name, location_code, zone_type, description) VALUES
  ('Hostel A', 'HST-A', 'hostel', 'Hostel A Residential Block'),
  ('Hostel B', 'HST-B', 'hostel', 'Hostel B Residential Block'),
  ('Hostel C', 'HST-C', 'hostel', 'Hostel C Residential Block'),
  ('Hostel D', 'HST-D', 'hostel', 'Hostel D Residential Block'),
  ('Hostel E', 'HST-E', 'hostel', 'Hostel E Residential Block'),
  ('Hostel F', 'HST-F', 'hostel', 'Hostel F Residential Block'),
  ('Hostel G', 'HST-G', 'hostel', 'Hostel G Residential Block'),
  ('Hostel H', 'HST-H', 'hostel', 'Hostel H Residential Block'),
  ('Hostel I', 'HST-I', 'hostel', 'Hostel I Residential Block'),
  ('Hostel J', 'HST-J', 'hostel', 'Hostel J Residential Block'),
  ('Hostel K', 'HST-K', 'hostel', 'Hostel K Residential Block'),
  ('Hostel L', 'HST-L', 'hostel', 'Hostel L Residential Block'),
  ('Hostel M', 'HST-M', 'hostel', 'Hostel M Residential Block'),
  ('Hostel N', 'HST-N', 'hostel', 'Hostel N Residential Block'),
  ('Hostel O', 'HST-O', 'hostel', 'Hostel O Residential Block'),
  ('Hostel P', 'HST-P', 'hostel', 'Hostel P Residential Block'),
  ('Hostel Q', 'HST-Q', 'hostel', 'Hostel Q Residential Block'),
  ('Hostel R', 'HST-R', 'hostel', 'Hostel R Residential Block'),
  ('Hostel S', 'HST-S', 'hostel', 'Hostel S Residential Block'),
  ('Hostel T', 'HST-T', 'hostel', 'Hostel T Residential Block'),
  ('CSED', 'ACAD-CSED', 'academic', 'Computer Science & Engineering Department'),
  ('TSLAS', 'ACAD-TSLAS', 'academic', 'Thapar School of Liberal Arts & Sciences'),
  ('COS', 'FAC-COS', 'facility', 'Centre of Studies & Student Activity Hub'),
  ('Sports Complex', 'FAC-SPORTS', 'facility', 'TIET Central Sports Complex & Grounds'),
  ('Campus Gates', 'GATE-MAIN', 'gate', 'TIET Main & Academic Entry Gates');

-- ----------------------------------------------------------------------------
-- 2. USERS (12 Students + 3 Drivers + 1 Admin = 16 Users)
-- ----------------------------------------------------------------------------
INSERT INTO users (full_name, roll_number, email, phone, password_hash, role, department) VALUES
  -- Students (Password: Student@123)
  ('Sakshi Goyal', '2026010102', 'sakshi.goyal@thapar.edu', '9876500102', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'MCA'),
  ('Shreeya Bhatia', '2026010111', 'shreeya.bhatia@thapar.edu', '9876500111', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'MCA'),
  ('Aarav Sharma', '2026010103', 'aarav.sharma@thapar.edu', '9876500103', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'MCA'),
  ('Ananya Verma', '2026010104', 'ananya.verma@thapar.edu', '9876500104', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'MCA'),
  ('Rohan Mehta', '2026010105', 'rohan.mehta@thapar.edu', '9876500105', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'B.Tech CSE'),
  ('Ishita Kaur', '2026010106', 'ishita.kaur@thapar.edu', '9876500106', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'B.Tech CSE'),
  ('Kabir Malhotra', '2026010107', 'kabir.malhotra@thapar.edu', '9876500107', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'TSLAS'),
  ('Meera Nair', '2026010108', 'meera.nair@thapar.edu', '9876500108', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'MCA'),
  ('Vihaan Gupta', '2026010109', 'vihaan.gupta@thapar.edu', '9876500109', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'B.Tech ECE'),
  ('Diya Kapoor', '2026010110', 'diya.kapoor@thapar.edu', '9876500110', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'MCA'),
  ('Arjun Bansal', '2026010112', 'arjun.bansal@thapar.edu', '9876500112', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'B.Tech ME'),
  ('Neha Joshi', '2026010113', 'neha.joshi@thapar.edu', '9876500113', '$2b$10$gLZ8y3mc2BmEc2usRDw9EeSdehsXguSL4D1pT9oZcTW5TItNZMJyK', 'student', 'MCA'),

  -- Drivers (Password: Driver@123)
  ('Rajesh Kumar', 'DRV-101', 'rajesh.driver@thapar.edu', '9815011101', '$2b$10$ej/SwN2i6lFdNY0I508wp.WnOFRcZ1wITZ2Z0Xwzf6ojcIkBugCi2', 'driver', 'Campus E-Fleet'),
  ('Harpreet Singh', 'DRV-102', 'harpreet.driver@thapar.edu', '9815011102', '$2b$10$ej/SwN2i6lFdNY0I508wp.WnOFRcZ1wITZ2Z0Xwzf6ojcIkBugCi2', 'driver', 'Campus E-Fleet'),
  ('Suresh Yadav', 'DRV-103', 'suresh.driver@thapar.edu', '9815011103', '$2b$10$ej/SwN2i6lFdNY0I508wp.WnOFRcZ1wITZ2Z0Xwzf6ojcIkBugCi2', 'driver', 'Campus E-Fleet'),

  -- Admin (Password: Admin@123)
  ('TIET Transport Admin', 'ADMIN-001', 'transport.admin@thapar.edu', '01752393021', '$2b$10$5SfIM/1boWe/ow6XErGEkuAJVQS0JQpFivHo.NHsWayXCaZymMXGG', 'admin', 'Transport Cell');

-- ----------------------------------------------------------------------------
-- 3. DRIVERS (3 Drivers)
-- ----------------------------------------------------------------------------
INSERT INTO drivers (user_id, license_number, badge_code, experience_years, verification_status, avg_rating, total_trips)
SELECT user_id, 'PB11-20210045123', 'TIET-EV-01', 5, 'verified', 4.80, 142 FROM users WHERE roll_number = 'DRV-101';

INSERT INTO drivers (user_id, license_number, badge_code, experience_years, verification_status, avg_rating, total_trips)
SELECT user_id, 'PB11-20200088210', 'TIET-EV-02', 6, 'verified', 4.65, 118 FROM users WHERE roll_number = 'DRV-102';

INSERT INTO drivers (user_id, license_number, badge_code, experience_years, verification_status, avg_rating, total_trips)
SELECT user_id, 'PB11-20220031987', 'TIET-EV-03', 3, 'verified', 4.90, 89 FROM users WHERE roll_number = 'DRV-103';

-- ----------------------------------------------------------------------------
-- 4. VEHICLES (3 Campus Electric Vehicles, 4 seats each)
-- ----------------------------------------------------------------------------
INSERT INTO vehicles (driver_id, vehicle_number, vehicle_model, vehicle_type, capacity, battery_status, is_active) VALUES
  (1, 'PB-11-EV-101', 'Mahindra Treo Campus E-Cart', 'e-rickshaw', 4, 'full', 1),
  (2, 'PB-11-EV-102', 'Piaggio Ape E-City FX', 'e-rickshaw', 4, 'good', 1),
  (3, 'PB-11-EV-103', 'Kinetic Safar Smart EV', 'e-buggy', 4, 'full', 1);

-- ----------------------------------------------------------------------------
-- 5. RIDES (12 Campus Rides: 9 Scheduled Upcoming + 3 Completed Historical)
-- ----------------------------------------------------------------------------
-- Note: Location IDs:
--   1=Hostel A, 2=Hostel B, 3=Hostel C, 8=Hostel H, 10=Hostel J, 13=Hostel M,
--   15=Hostel O, 16=Hostel P, 17=Hostel Q, 21=CSED, 22=TSLAS, 23=COS,
--   24=Sports Complex, 25=Campus Gates

INSERT INTO rides (driver_id, vehicle_id, pickup_location_id, drop_location_id, departure_time, total_seats, available_seats, total_trip_fare, status, notes) VALUES
  -- Ride 1: Featured 8:50 AM Hostel Q -> CSED morning lecture shuttle (will have 3 bookings -> 1 seat left)
  (1, 1, 17, 21, DATE_ADD(NOW(), INTERVAL 35 MINUTE), 4, 4, 40.00, 'scheduled', 'Morning CSED Lab Shuttle via Main Road'),
  -- Ride 2: Hostel Q -> CSED (4 seats available)
  (2, 2, 17, 21, DATE_ADD(NOW(), INTERVAL 75 MINUTE), 4, 4, 40.00, 'scheduled', 'Express CSED Block Drop'),
  -- Ride 3: Hostel A -> TSLAS
  (3, 3, 1, 22, DATE_ADD(NOW(), INTERVAL 50 MINUTE), 4, 4, 40.00, 'scheduled', 'TSLAS Morning Seminar Pool'),
  -- Ride 4: Hostel M -> COS
  (1, 1, 13, 23, DATE_ADD(NOW(), INTERVAL 2 HOUR), 4, 4, 40.00, 'scheduled', 'COS Lunch & Library Drop'),
  -- Ride 5: CSED -> Hostel Q
  (2, 2, 21, 17, DATE_ADD(NOW(), INTERVAL 3 HOUR), 4, 4, 40.00, 'scheduled', 'Post-Lab Return to Hostel Q'),
  -- Ride 6: Hostel O -> Sports Complex
  (3, 3, 15, 24, DATE_ADD(NOW(), INTERVAL 4 HOUR), 4, 4, 40.00, 'scheduled', 'Evening Sports Practice Shuttle'),
  -- Ride 7: COS -> Campus Gates
  (1, 1, 23, 25, DATE_ADD(NOW(), INTERVAL 5 HOUR), 4, 4, 40.00, 'scheduled', 'Main Gate Evening Exit Pool'),
  -- Ride 8: Hostel J -> CSED (Tomorrow morning)
  (2, 2, 10, 21, DATE_ADD(CURDATE(), INTERVAL 32 HOUR), 4, 4, 40.00, 'scheduled', '08:00 AM CSED Morning Pool'),
  -- Ride 9: Campus Gates -> Hostel H
  (3, 3, 25, 8, DATE_ADD(CURDATE(), INTERVAL 34 HOUR), 4, 4, 40.00, 'scheduled', 'Campus Entry to Hostel H'),
  -- Ride 10: Completed Historical Ride (Hostel Q -> CSED)
  (1, 1, 17, 21, DATE_SUB(NOW(), INTERVAL 1 DAY), 4, 0, 40.00, 'completed', 'Completed full 4/4 morning pool'),
  -- Ride 11: Completed Historical Ride (Hostel C -> TSLAS)
  (2, 2, 3, 22, DATE_SUB(NOW(), INTERVAL 2 DAY), 4, 2, 40.00, 'completed', 'Completed partial 2/4 pool'),
  -- Ride 12: Completed Historical Ride (CSED -> Campus Gates)
  (3, 3, 21, 25, DATE_SUB(NOW(), INTERVAL 1 DAY), 4, 1, 40.00, 'completed', 'Completed 3/4 evening pool');

-- ----------------------------------------------------------------------------
-- 6. BOOKINGS (Active & Completed Bookings; Triggers update scheduled rides)
-- ----------------------------------------------------------------------------
-- Active confirmed bookings on Ride 1 (Hostel Q -> CSED): 3 seats booked -> 1 seat remaining!
INSERT INTO bookings (ride_id, student_id, seats_booked, fare_amount, fare_policy_note, booking_status) VALUES
  (1, 3, 1, 10.00, 'Pooled estimate: Rs.10.00/seat at full 4-seat pool (Rs.40.00 total fare split equally; adjusted if ride departs partially filled).', 'confirmed'),
  (1, 4, 1, 10.00, 'Pooled estimate: Rs.10.00/seat at full 4-seat pool (Rs.40.00 total fare split equally; adjusted if ride departs partially filled).', 'confirmed'),
  (1, 5, 1, 10.00, 'Pooled estimate: Rs.10.00/seat at full 4-seat pool (Rs.40.00 total fare split equally; adjusted if ride departs partially filled).', 'confirmed'),
  -- Active confirmed booking on Ride 3 (Hostel A -> TSLAS): 1 seat booked -> 3 remaining
  (3, 2, 1, 10.00, 'Pooled estimate: Rs.10.00/seat at full 4-seat pool (Rs.40.00 total fare split equally; adjusted if ride departs partially filled).', 'confirmed'),
  -- Active confirmed booking on Ride 4 (Hostel M -> COS): 1 seat booked -> 3 remaining
  (4, 1, 1, 10.00, 'Pooled estimate: Rs.10.00/seat at full 4-seat pool (Rs.40.00 total fare split equally; adjusted if ride departs partially filled).', 'confirmed'),
  -- Completed bookings on Ride 10 (Full 4/4 pool -> Rs.10 each)
  (10, 1, 1, 10.00, 'Full pool settled (4/4 seats): Rs.10.00/seat of Rs.40.00 total fare.', 'completed'),
  (10, 2, 1, 10.00, 'Full pool settled (4/4 seats): Rs.10.00/seat of Rs.40.00 total fare.', 'completed'),
  (10, 6, 1, 10.00, 'Full pool settled (4/4 seats): Rs.10.00/seat of Rs.40.00 total fare.', 'completed'),
  (10, 7, 1, 10.00, 'Full pool settled (4/4 seats): Rs.10.00/seat of Rs.40.00 total fare.', 'completed'),
  -- Completed bookings on Ride 11 (Partial 2/4 pool -> Rs.20 each)
  (11, 8, 1, 20.00, 'Partial pool settled (2/4 seats): Rs.20.00/seat equal split of Rs.40.00 total fare.', 'completed'),
  (11, 9, 1, 20.00, 'Partial pool settled (2/4 seats): Rs.20.00/seat equal split of Rs.40.00 total fare.', 'completed'),
  -- Cancelled booking demonstration on Ride 5
  (5, 10, 1, 10.00, 'Pooled estimate: Rs.10.00/seat at full 4-seat pool.', 'cancelled');

-- ----------------------------------------------------------------------------
-- 7. OTP VERIFICATIONS (1:1 with bookings)
-- ----------------------------------------------------------------------------
INSERT INTO otp_verifications (booking_id, otp_code, is_verified, verified_by_driver_id, verified_at, expires_at) VALUES
  (1, '4821', 0, NULL, NULL, DATE_ADD(NOW(), INTERVAL 4 HOUR)),
  (2, '7394', 0, NULL, NULL, DATE_ADD(NOW(), INTERVAL 4 HOUR)),
  (3, '1562', 0, NULL, NULL, DATE_ADD(NOW(), INTERVAL 4 HOUR)),
  (4, '6208', 0, NULL, NULL, DATE_ADD(NOW(), INTERVAL 4 HOUR)),
  (5, '9043', 0, NULL, NULL, DATE_ADD(NOW(), INTERVAL 6 HOUR)),
  (6, '3112', 1, 1, DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),
  (7, '5489', 1, 1, DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),
  (8, '8820', 1, 1, DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),
  (9, '2741', 1, 1, DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),
  (10, '6635', 1, 2, DATE_SUB(NOW(), INTERVAL 2 DAY), NOW()),
  (11, '1904', 1, 2, DATE_SUB(NOW(), INTERVAL 2 DAY), NOW()),
  (12, '5501', 0, NULL, NULL, DATE_ADD(NOW(), INTERVAL 6 HOUR));

-- ----------------------------------------------------------------------------
-- 8. PAYMENTS (1:1 with bookings)
-- ----------------------------------------------------------------------------
INSERT INTO payments (booking_id, user_id, amount, payment_method, payment_status, transaction_ref, paid_at) VALUES
  (1, 3, 10.00, 'campus_wallet', 'paid', 'ERS-SEED-0001', NOW()),
  (2, 4, 10.00, 'upi', 'paid', 'ERS-SEED-0002', NOW()),
  (3, 5, 10.00, 'campus_wallet', 'paid', 'ERS-SEED-0003', NOW()),
  (4, 2, 10.00, 'campus_wallet', 'paid', 'ERS-SEED-0004', NOW()),
  (5, 1, 10.00, 'upi', 'paid', 'ERS-SEED-0005', NOW()),
  (6, 1, 10.00, 'campus_wallet', 'paid', 'ERS-SEED-0006', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (7, 2, 10.00, 'campus_wallet', 'paid', 'ERS-SEED-0007', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (8, 6, 10.00, 'upi', 'paid', 'ERS-SEED-0008', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (9, 7, 10.00, 'cash', 'paid', 'ERS-SEED-0009', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (10, 8, 20.00, 'upi', 'adjusted', 'ERS-SEED-0010', DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (11, 9, 20.00, 'campus_wallet', 'adjusted', 'ERS-SEED-0011', DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (12, 10, 10.00, 'campus_wallet', 'refunded', 'ERS-SEED-0012', NOW());

-- ----------------------------------------------------------------------------
-- 9. RATINGS (Post-trip feedback from students for completed rides)
-- ----------------------------------------------------------------------------
INSERT INTO ratings (booking_id, ride_id, student_id, driver_id, rating_value, review_comment) VALUES
  (6, 10, 1, 1, 5, 'Very punctual at Hostel Q and smooth electric ride to CSED!'),
  (7, 10, 2, 1, 5, 'Clean e-cart, quick OTP check, and fair ₹10 pooled fare.'),
  (8, 10, 6, 1, 4, 'Comfortable morning commute before 9 AM lecture.'),
  (10, 11, 8, 2, 5, 'Transparent fare split when 2 passengers boarded. Polite driver.'),
  (11, 11, 9, 2, 4, 'Reached TSLAS right on time.');
