# MINI PROJECT REPORT
## ON
# **E-RIDESYNC – An Intelligent Campus E-Ride Pooling & Management System**

*Submitted for the course*  
**DATABASE MANAGEMENT SYSTEM (DBMS)**

---

**Submitted by**  
- **Student Name(s):** Sakshi Goyal, Shreeya Bhatia  
- **Roll Number(s):** 2026010102, 2026010111  
- **Class / Semester:** MCA  

**Submitted to**  
- **Faculty Name:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
- **Department:** Computer Science & Applications  
- **Institute / University:** Thapar Institute of Engineering and Technology (TIET), Patiala  
- **Academic Session:** 2026 – 2027  

---

## CERTIFICATE

This is to certify that the mini project entitled **“E-RIDESYNC – An Intelligent Campus E-Ride Pooling & Management System”** has been successfully completed by **Sakshi Goyal** (Roll Number: **2026010102**) and **Shreeya Bhatia** (Roll Number: **2026010111**), as part of the academic requirements for the course **Database Management System (DBMS)** during the academic session **2026–2027**.

The work has been carried out under my guidance and supervision.

- **Project Guide:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
- **Designation:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
- **Department:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
- **Signature:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
- **Date:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
- **Head of Department:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  

---

## DECLARATION

We hereby declare that the mini project entitled **“E-RIDESYNC – An Intelligent Campus E-Ride Pooling & Management System”** is our original academic work, completed as part of the **Database Management System (DBMS)** course. The project has been carried out under the guidance of \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_.

We further declare that all sources used in preparing this report have been appropriately acknowledged.

- **Student Name(s):** Sakshi Goyal, Shreeya Bhatia  
- **Roll Number(s):** 2026010102, 2026010111  
- **Date:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
- **Signature(s):** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  

---

## ACKNOWLEDGEMENT

We express our sincere gratitude to our project guide for valuable guidance and support throughout this mini project. We also thank the Department and **Thapar Institute of Engineering and Technology (TIET), Patiala** for providing the facilities and learning environment required to complete this work.

Finally, we thank our classmates, friends, and family members for their encouragement and assistance.

---

## ABSTRACT

This report presents the design and implementation of **E-RIDESYNC**, a campus electric ride-pooling and management database application developed as part of the **Database Management System (DBMS)** course for **Thapar Institute of Engineering and Technology (TIET)**. The project aims to organize campus ride data systematically, remove duplicate records, protect seat counts from overbooking, and make shared student travel fast and affordable.

The database is designed using relational principles up to **Third Normal Form (3NF)** with **9 connected tables** and implemented using **MySQL 8.4 (InnoDB)**. Important DBMS features such as primary keys, foreign keys, `UNIQUE` and `CHECK` constraints, SQL joins (`INNER`, `LEFT`, `RIGHT`), aggregate functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`), `GROUP BY` with `HAVING`, views, stored procedures, triggers, and ACID transactions (`START TRANSACTION` with `SELECT ... FOR UPDATE`) are applied directly in the working system. A ₹40 campus trip is shared equally among 4 passengers (₹10 each) and secured with a 4-digit boarding OTP. The application is built with a **React + Vite + Tailwind CSS** user interface, a **Node.js + Express.js** backend with **JWT** and **bcrypt** authentication, and tested across 12 end-to-end and concurrency test cases.

**Keywords:** DBMS, relational database, SQL, normalization, 3NF, integrity constraints, triggers, ACID transactions, stored procedures, E-RIDESYNC.

---

## TABLE OF CONTENTS

- Certificate
- Declaration
- Acknowledgement
- Abstract
- Chapter 1: Introduction
- Chapter 2: Problem Statement and Objectives
- Chapter 3: System Analysis and Requirements
- Chapter 4: Database Design
- Chapter 5: Implementation
- Chapter 6: Testing and Results
- Chapter 7: Conclusion and Future Scope
- References
- Appendix A: SQL Scripts
- Appendix B: Screenshots

---

## CHAPTER 1: INTRODUCTION

### 1.1 Background
Database Management Systems (DBMS) give us a clean and reliable way to store, organize, search, and update data. When a database is properly planned, it avoids repeating the same information in multiple places, keeps updates accurate, and answers questions quickly using SQL queries. This mini project applies these core DBMS ideas to solve a real daily problem inside the **Thapar Institute of Engineering and Technology (TIET)** campus: shared electric ride pooling between hostels, academic departments, and campus gates.

### 1.2 Existing System
Right now, campus e-rickshaw travel works mostly offline and without any central system:
- Students walk to hostel gates or campus stops without knowing if an e-rickshaw has free seats.
- Drivers have no booking list, so seats often go empty on some trips while other stops are crowded.
- Splitting a ₹40 fare between 4 students (₹10 each) or fewer students often leads to confusion and loose-change issues.
- There is no digital boarding proof (like an OTP), no trip history, and no easy way for campus transport staff to see which hostel routes are busiest.

### 1.3 Proposed System
**E-RIDESYNC** solves these issues using a structured **MySQL relational database** connected to an **Express.js backend** and a **React web app**:
- Related data is stored cleanly across **9 normalized tables** (`users`, `drivers`, `vehicles`, `locations`, `rides`, `bookings`, `payments`, `otp_verifications`, and `ratings`).
- Primary keys, foreign keys, `UNIQUE` rules, and `CHECK` constraints keep every record valid.
- Database **triggers** automatically reduce available seats when a student books and restore seats when a booking is cancelled.
- **ACID row-locking transactions (`SELECT ... FOR UPDATE`)** stop two students from accidentally booking the exact same last seat at the same time.
- Drivers verify a **4-digit boarding OTP**, complete trips to settle the fare fairly, and receive **student ratings** that update their average rating automatically.

### 1.4 Scope
**Covered in the current system:**
- **Users:** Students (login with TIET roll number), Drivers, and Campus Admin.
- **Campus Locations:** 25 predefined TIET locations (`Hostel A` to `Hostel T`, `CSED`, `TSLAS`, `COS`, `Sports Complex`, and `Campus Gates`).
- **Operations:** Student registration, JWT login, posting rides, searching rides, booking seats, cancelling bookings, boarding OTP verification, trip completion with ₹40 fare split, driver ratings, and Admin SQL traffic reports.

**Outside the current scope:**
- Live GPS map tracking of moving vehicles.
- Real bank / UPI payment gateway integration (payment records are stored in the `payments` table using Campus Wallet, UPI, or Cash selection).

---

## CHAPTER 2: PROBLEM STATEMENT AND OBJECTIVES

### 2.1 Problem Statement
Students at TIET commute daily between 20 residential hostels and academic blocks such as `CSED`, `TSLAS`, `COS`, and the `Sports Complex`. Without a database-backed pooling system, there is no live record of seat availability, no protection against double-booking the last seat, no clear fare-sharing record when rides are full or partially filled, and no way for transport administrators to generate route traffic statistics. A relational DBMS-driven application is needed to handle bookings safely, enforce rules automatically, and keep complete trip records.

### 2.2 Objectives
- Design and implement a **3NF relational database** in MySQL for campus ride pooling.
- Identify all entities, attributes, relationships, primary keys, and foreign keys cleanly.
- Apply integrity constraints (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK`, `DEFAULT`) to keep data valid.
- Implement insert, update, delete, and search operations using parameterized SQL queries.
- Use SQL joins (`INNER`, `LEFT`, `RIGHT`), aggregate functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`), `GROUP BY`, and `HAVING` for receipts and campus traffic reports.
- Prevent overbooking using **MySQL triggers** and **ACID transactions** (`START TRANSACTION`, `SELECT ... FOR UPDATE`, `COMMIT`, `ROLLBACK`).
- Test the complete system with real test cases, including simultaneous last-seat booking attempts.

### 2.3 Project Outcomes
- Complete normalized MySQL database scripts (`schema.sql`, `triggers.sql`, `views.sql`, `procedures.sql`, `seed.sql`).
- Working **Node.js + Express.js** REST API with JWT and `bcrypt` security.
- Working **React + Vite + Tailwind CSS** web interface with 10 pages for Students, Drivers, and Admins.
- Automated E2E and concurrency test script (`testE2E.js`) with all 12 test cases passing.
- Complete project documentation including ER Diagram, Normalization guide, and Project Report.

---

## CHAPTER 3: SYSTEM ANALYSIS AND REQUIREMENTS

### 3.1 Functional Requirements
- Register new students using unique TIET roll numbers and email IDs.
- Log in securely using Roll Number / User ID and password (`bcrypt` + JWT).
- Search available rides by pickup location, destination, date, and minimum seats.
- Book seats atomically, generate a unique 4-digit boarding OTP, and create a payment record.
- Cancel confirmed bookings and automatically restore available seats.
- Allow drivers to post new rides, view booked passengers, verify 4-digit boarding OTPs, and complete trips.
- Split a ₹40 trip fare fairly (₹10 each for 4 passengers, and clearly calculate equal shares for partially filled rides).
- Allow students to rate drivers (1–5 stars) after trip completion.
- Allow admins to view campus traffic statistics and SQL join/aggregate reports.

### 3.2 Non-Functional Requirements
- **Data Integrity & Consistency:** Enforced by MySQL InnoDB foreign keys, `CHECK` constraints, and triggers.
- **Concurrency Safety (ACID):** Row-level locking (`FOR UPDATE`) ensures zero overbooking even under simultaneous requests.
- **Security:** Passwords hashed with `bcrypt`; APIs protected by JWT tokens and parameterized SQL queries against SQL injection.
- **Usability & Speed:** Clean white, navy blue, and green UI that works smoothly on both desktop and mobile screens.

### 3.3 Hardware and Software Requirements

| Component | Specification Used |
|---|---|
| **Hardware** | Computer with 4 GB RAM or more (x64 processor) |
| **Operating System** | Windows 10 / 11 (compatible with Linux / macOS) |
| **DBMS Software** | MySQL 8.4.13 Community Server (InnoDB Engine) |
| **Database Language** | SQL (DDL, DML, DCL/TCL, Triggers, Stored Procedures, Views) |
| **Backend Runtime** | Node.js v22.23.5 LTS + Express.js + `mysql2` |
| **Frontend Stack** | React.js 18 + Vite 7 + Tailwind CSS 3 + Axios + Lucide Icons |
| **Development Tool** | Visual Studio Code (VS Code) & MySQL CLI |

### 3.4 Users and Roles

| Role | Example Account | Permitted Operations |
|---|---|---|
| **Student** | `2026010102` (Sakshi Goyal) | Register, login, search rides, book seats, view 4-digit boarding OTP, cancel confirmed bookings, view booking history, update profile, rate completed trips. |
| **Driver** | `DRV-101` (Rajesh Kumar) | Login, post new rides, view passenger list, verify 4-digit boarding OTPs, complete/cancel rides, view student ratings. |
| **Admin** | `ADMIN-001` (Transport Admin) | Login, view 8 live KPIs, analyze campus traffic statistics, inspect SQL Views, `INNER`/`LEFT`/`RIGHT JOIN` tables, and driver performance reports. |

---

## CHAPTER 4: DATABASE DESIGN

### 4.1 Entity–Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o| DRIVERS : "1:0..1 profile"
    USERS ||--o{ BOOKINGS : "1:N places"
    USERS ||--o{ PAYMENTS : "1:N makes"
    USERS ||--o{ RATINGS : "1:N writes"

    DRIVERS ||--o{ VEHICLES : "1:N owns"
    DRIVERS ||--o{ RIDES : "1:N drives"
    DRIVERS ||--o{ RATINGS : "1:N receives"
    DRIVERS ||--o{ OTP_VERIFICATIONS : "1:N verifies"

    VEHICLES ||--o{ RIDES : "1:N used in"
    LOCATIONS ||--o{ RIDES : "1:N pickup"
    LOCATIONS ||--o{ RIDES : "1:N drop"

    RIDES ||--o{ BOOKINGS : "1:N has"
    RIDES ||--o{ RATINGS : "1:N rated on"

    BOOKINGS ||--|| PAYMENTS : "1:1 payment"
    BOOKINGS ||--|| OTP_VERIFICATIONS : "1:1 OTP"
    BOOKINGS ||--o| RATINGS : "1:0..1 rating"
```

*Figure 4.1: Entity–Relationship (ER) Diagram of E-RIDESYNC (9 Entities).*

### 4.2 Relational Schema
Primary keys are marked **<u>PK</u>** and foreign keys are marked **FK**:

1. **USERS**(<u>`user_id`</u>, `full_name`, `roll_number`, `email`, `phone`, `password_hash`, `role`, `department`, `is_active`, `created_at`, `updated_at`)
2. **DRIVERS**(<u>`driver_id`</u>, `user_id` [FK → `users.user_id`], `license_number`, `badge_code`, `experience_years`, `verification_status`, `avg_rating`, `total_trips`, `created_at`)
3. **VEHICLES**(<u>`vehicle_id`</u>, `driver_id` [FK → `drivers.driver_id`], `vehicle_number`, `vehicle_model`, `vehicle_type`, `capacity`, `battery_status`, `is_active`, `created_at`)
4. **LOCATIONS**(<u>`location_id`</u>, `location_name`, `location_code`, `zone_type`, `description`, `is_active`)
5. **RIDES**(<u>`ride_id`</u>, `driver_id` [FK → `drivers.driver_id`], `vehicle_id` [FK → `vehicles.vehicle_id`], `pickup_location_id` [FK → `locations.location_id`], `drop_location_id` [FK → `locations.location_id`], `departure_time`, `total_seats`, `available_seats`, `total_trip_fare`, `status`, `notes`, `created_at`, `updated_at`)
6. **BOOKINGS**(<u>`booking_id`</u>, `ride_id` [FK → `rides.ride_id`], `student_id` [FK → `users.user_id`], `seats_booked`, `fare_amount`, `fare_policy_note`, `booking_status`, `booked_at`, `cancelled_at`, `cancellation_reason`)
7. **PAYMENTS**(<u>`payment_id`</u>, `booking_id` [FK → `bookings.booking_id`], `user_id` [FK → `users.user_id`], `amount`, `payment_method`, `payment_status`, `transaction_ref`, `paid_at`, `created_at`)
8. **OTP_VERIFICATIONS**(<u>`otp_id`</u>, `booking_id` [FK → `bookings.booking_id`], `otp_code`, `is_verified`, `verified_by_driver_id` [FK → `drivers.driver_id`], `verified_at`, `expires_at`, `created_at`)
9. **RATINGS**(<u>`rating_id`</u>, `booking_id` [FK → `bookings.booking_id`], `ride_id` [FK → `rides.ride_id`], `student_id` [FK → `users.user_id`], `driver_id` [FK → `drivers.driver_id`], `rating_value`, `review_comment`, `created_at`)

### 4.3 Data Dictionary (Key Attributes Across All 9 Tables)

| Table | Attribute | Data Type | Description / Constraint |
|---|---|---|---|
| `users` | `user_id` | `INT` | Primary Key (`AUTO_INCREMENT`) |
| `users` | `roll_number` | `VARCHAR(30)` | `UNIQUE`, `NOT NULL`; TIET roll number or staff ID |
| `users` | `email` | `VARCHAR(150)` | `UNIQUE`, `NOT NULL` |
| `users` | `role` | `ENUM('student','driver','admin')` | `NOT NULL`, `DEFAULT 'student'` |
| `drivers` | `driver_id` | `INT` | Primary Key (`AUTO_INCREMENT`) |
| `drivers` | `user_id` | `INT` | Foreign Key → `users(user_id)`, `UNIQUE` |
| `drivers` | `license_number` | `VARCHAR(50)` | `UNIQUE`, `NOT NULL` |
| `drivers` | `avg_rating` | `DECIMAL(3,2)` | `CHECK (avg_rating BETWEEN 0.00 AND 5.00)` |
| `vehicles` | `vehicle_id` | `INT` | Primary Key (`AUTO_INCREMENT`) |
| `vehicles` | `vehicle_number` | `VARCHAR(30)` | `UNIQUE`, `NOT NULL` (e.g., `PB-11-EV-101`) |
| `vehicles` | `capacity` | `INT` | `NOT NULL`, `CHECK (capacity BETWEEN 1 AND 12)` |
| `locations` | `location_id` | `INT` | Primary Key (`AUTO_INCREMENT`) |
| `locations` | `location_name` | `VARCHAR(80)` | `UNIQUE`, `NOT NULL` (25 campus hubs) |
| `locations` | `zone_type` | `ENUM('hostel','academic','facility','gate')` | `NOT NULL` |
| `rides` | `ride_id` | `INT` | Primary Key (`AUTO_INCREMENT`) |
| `rides` | `pickup_location_id` | `INT` | FK → `locations(location_id)`, `<> drop_location_id` |
| `rides` | `available_seats` | `INT` | `CHECK (available_seats >= 0 AND available_seats <= total_seats)` |
| `rides` | `total_trip_fare` | `DECIMAL(8,2)` | `DEFAULT 40.00`, `CHECK (total_trip_fare > 0)` |
| `bookings` | `booking_id` | `INT` | Primary Key (`AUTO_INCREMENT`) |
| `bookings` | `seats_booked` | `INT` | `CHECK (seats_booked BETWEEN 1 AND 4)` |
| `bookings` | `booking_status` | `ENUM('confirmed','boarded','completed','cancelled')` | `NOT NULL`, `DEFAULT 'confirmed'` |
| `payments` | `payment_id` | `INT` | Primary Key (`AUTO_INCREMENT`) |
| `payments` | `transaction_ref` | `VARCHAR(64)` | `UNIQUE`, `NOT NULL` |
| `otp_verifications` | `otp_code` | `CHAR(4)` | `NOT NULL`, `CHECK (otp_code REGEXP '^[0-9]{4}$')` |
| `ratings` | `rating_value` | `INT` | `NOT NULL`, `CHECK (rating_value BETWEEN 1 AND 5)` |

### 4.4 Normalization (1NF → 2NF → 3NF in Easy Words)
If we stored everything in one giant Excel-like table, every booking row would repeat the student's name, driver's license, vehicle model, and hostel name over and over. That creates **insertion, update, and deletion anomalies** (for example, updating one driver's phone number would require editing hundreds of rows).

We normalized the database cleanly in three steps:
1. **First Normal Form (1NF):**
   - Every column holds only **one single value** (no comma-separated lists or repeating columns).
   - Every table has a **Primary Key**, and the many-to-many link between students and rides is split into the `bookings` table.
2. **Second Normal Form (2NF):**
   - Every table uses a single-column primary key (`user_id`, `ride_id`, `booking_id`, etc.), so there are **no partial dependencies**.
   - Ride details (`departure_time`, `total_trip_fare`) stay in `rides`, student details stay in `users`, and booking details (`seats_booked`, `fare_amount`) stay in `bookings`.
3. **Third Normal Form (3NF):**
   - There are **no transitive dependencies** (a non-key column never depends on another non-key column):
     - Driver details (`license_number`, `badge_code`) are moved into `drivers` instead of sitting in `users` with `NULL`s for students.
     - Vehicle details (`capacity`, `vehicle_model`) are moved into `vehicles` instead of repeating in `rides`.
     - Campus stop names are stored once in `locations` instead of repeating text in `rides`.
     - Payment details, 4-digit OTPs, and ratings live in their own 1:1 tables (`payments`, `otp_verifications`, `ratings`) linked to `bookings`.

### 4.5 Integrity Constraints
- **Primary Keys:** Auto-increment integer IDs on all 9 tables.
- **Foreign Keys:** Connect child records to parent tables (`ON DELETE RESTRICT` on bookings/rides to preserve history; `ON DELETE CASCADE` on 1:1 dependent records).
- **UNIQUE Constraints:** `roll_number`, `email`, `license_number`, `badge_code`, `vehicle_number`, `location_name`, `transaction_ref`, and 1:1 `booking_id` in `payments`, `otp_verifications`, and `ratings`.
- **NOT NULL & CHECK Constraints:** Enforce valid seat counts (`available_seats >= 0`), positive trip fares, 4-digit numeric OTPs, and 1–5 star ratings.

---

## CHAPTER 5: IMPLEMENTATION

### 5.1 Database and Table Creation
*(Representative core DDL from `database/schema.sql`; full 9-table DDL is attached in Appendix A.)*

```sql
CREATE DATABASE eridesync_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE eridesync_db;

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  roll_number VARCHAR(30) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'driver', 'admin') NOT NULL DEFAULT 'student',
  department VARCHAR(80) NOT NULL DEFAULT 'MCA',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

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
  CONSTRAINT chk_rides_locations CHECK (pickup_location_id <> drop_location_id),
  CONSTRAINT chk_rides_avail_seats CHECK (available_seats >= 0 AND available_seats <= total_seats),
  FOREIGN KEY (driver_id) REFERENCES drivers(driver_id),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id),
  FOREIGN KEY (pickup_location_id) REFERENCES locations(location_id),
  FOREIGN KEY (drop_location_id) REFERENCES locations(location_id)
) ENGINE=InnoDB;
```

### 5.2 Sample Data Insertion
Our `database/seed.sql` inserts **25 TIET locations**, **12 students** (including `2026010102` Sakshi Goyal and `2026010111` Shreeya Bhatia), **3 drivers**, **3 electric vehicles**, **12 rides**, **12 bookings**, **12 OTP tokens**, **12 payments**, and **5 ratings**:

```sql
INSERT INTO locations (location_name, location_code, zone_type, description) VALUES
  ('Hostel Q', 'HST-Q', 'hostel', 'Hostel Q Residential Block'),
  ('CSED', 'ACAD-CSED', 'academic', 'Computer Science & Engineering Department'),
  ('TSLAS', 'ACAD-TSLAS', 'academic', 'Thapar School of Liberal Arts & Sciences'),
  ('COS', 'FAC-COS', 'facility', 'Centre of Studies & Student Activity Hub'),
  ('Sports Complex', 'FAC-SPORTS', 'facility', 'TIET Central Sports Complex & Grounds'),
  ('Campus Gates', 'GATE-MAIN', 'gate', 'TIET Main & Academic Entry Gates');

INSERT INTO rides (driver_id, vehicle_id, pickup_location_id, drop_location_id, departure_time, total_seats, available_seats, total_trip_fare, status)
VALUES (1, 1, 17, 21, DATE_ADD(NOW(), INTERVAL 35 MINUTE), 4, 4, 40.00, 'scheduled');
```

### 5.3 SQL Queries

**1. Display all campus locations**
```sql
SELECT location_id, location_name, zone_type FROM locations WHERE is_active = 1;
```

**2. Search student by roll number**
```sql
SELECT user_id, full_name, roll_number, email, department FROM users WHERE roll_number = '2026010102';
```

**3. Multi-Table `INNER JOIN` (Consolidated Trip Receipt)**
```sql
SELECT b.booking_id, stu.full_name AS student_name, stu.roll_number,
       lp.location_name AS pickup_location, ld.location_name AS drop_location,
       du.full_name AS driver_name, v.vehicle_number,
       b.seats_booked, b.fare_amount, p.payment_method, p.payment_status, p.transaction_ref
FROM bookings b
INNER JOIN users stu ON b.student_id = stu.user_id
INNER JOIN rides r ON b.ride_id = r.ride_id
INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
INNER JOIN locations ld ON r.drop_location_id = ld.location_id
INNER JOIN drivers drv ON r.driver_id = drv.driver_id
INNER JOIN users du ON drv.user_id = du.user_id
INNER JOIN vehicles v ON r.vehicle_id = v.vehicle_id
INNER JOIN payments p ON b.booking_id = p.booking_id;
```

**4. `LEFT JOIN` (All 25 Campus Locations Including Zero-Ride Hubs)**
```sql
SELECT l.location_id, l.location_name, l.zone_type,
       COUNT(r.ride_id) AS outgoing_rides,
       COALESCE(SUM(r.total_seats - r.available_seats), 0) AS seats_booked_from_here
FROM locations l
LEFT JOIN rides r ON l.location_id = r.pickup_location_id
GROUP BY l.location_id, l.location_name, l.zone_type;
```

**5. `RIGHT JOIN` (All Rides Right-Joined from Bookings)**
```sql
SELECT r.ride_id, lp.location_name AS pickup_location, ld.location_name AS drop_location,
       r.available_seats, COUNT(b.booking_id) AS booking_records
FROM bookings b
RIGHT JOIN rides r ON b.ride_id = r.ride_id
INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
INNER JOIN locations ld ON r.drop_location_id = ld.location_id
GROUP BY r.ride_id, lp.location_name, ld.location_name, r.available_seats;
```

**6. `GROUP BY` + `HAVING` + Aggregate Functions (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`)**
```sql
SELECT lp.location_name, lp.zone_type,
       COUNT(DISTINCT r.ride_id) AS ride_count,
       COUNT(b.booking_id) AS booking_count,
       COALESCE(MIN(b.fare_amount), 0.00) AS min_fare,
       COALESCE(MAX(b.fare_amount), 0.00) AS max_fare,
       COALESCE(ROUND(AVG(b.fare_amount), 2), 0.00) AS avg_fare,
       COALESCE(SUM(CASE WHEN b.booking_status IN ('confirmed','boarded','completed') THEN b.fare_amount ELSE 0 END), 0.00) AS revenue
FROM locations lp
INNER JOIN rides r ON lp.location_id = r.pickup_location_id
LEFT JOIN bookings b ON r.ride_id = b.ride_id
GROUP BY lp.location_id, lp.location_name, lp.zone_type
HAVING COUNT(DISTINCT r.ride_id) >= 1
ORDER BY ride_count DESC;
```

### 5.4 Additional DBMS Features (Triggers, Transactions, Views & Procedures)

**A. SQL Triggers (`database/triggers.sql`)**
- `trg_booking_after_insert`: Automatically subtracts `NEW.seats_booked` from `rides.available_seats`.
- `trg_booking_after_cancel`: Automatically adds `OLD.seats_booked` back to `rides.available_seats` on cancellation.
- `trg_rides_before_insert_seats` & `trg_rides_before_update_seats`: Raises `SQLSTATE '45000'` if `available_seats < 0` or `available_seats > vehicle.capacity`.
- `trg_rating_after_insert`: Automatically recalculates `drivers.avg_rating` whenever a student submits a rating.

**B. ACID Transactions (`sp_book_ride` in `database/procedures.sql`)**
- Uses `START TRANSACTION`, `SELECT ... FROM rides ... FOR UPDATE` (exclusive row lock), `INSERT INTO bookings` (firing Trigger 1), `INSERT INTO otp_verifications`, `INSERT INTO payments`, and `COMMIT` (with `EXIT HANDLER FOR SQLEXCEPTION` calling `ROLLBACK`). This guarantees that if two students click "Book Now" on the last remaining seat at the exact same millisecond, only one succeeds and the second is safely blocked.

**C. Database Views (`database/views.sql`)**
- `vw_available_rides`, `vw_student_booking_history`, `vw_driver_trip_history`, and `vw_admin_reports`.

**D. Stored Procedures (`database/procedures.sql`)**
- `sp_book_ride`, `sp_cancel_booking`, `sp_get_ride_availability`, `sp_complete_ride`, and `sp_generate_admin_report`.

### 5.5 Screenshots
The live working application (`http://localhost:5173`) and MySQL outputs were verified in the browser across the Landing Page, Student Dashboard, Search Rides, Ride Details (`Hostel Q → CSED`), and Admin Control Center (see **Appendix B**).

---

## CHAPTER 6: TESTING AND RESULTS

### 6.1 Test Cases
All tests were executed using our automated integration script (`node backend/src/scripts/testE2E.js`) against live MySQL 8.4 + Express API:

| Test ID | Operation / Input | Expected Result | Actual Result / Status |
|---|---|---|---|
| **TC01** | API Health & MySQL connection | HTTP 200 & MySQL ping OK | **PASS** (HTTP 200, MySQL connected) |
| **TC02** | Register new student (`POST /api/auth/register`) | HTTP 201, bcrypt hash saved, JWT returned | **PASS** (HTTP 201, token issued) |
| **TC03** | Login as Student, Driver, Admin | HTTP 200 with role-specific JWT | **PASS** (All 3 roles verified) |
| **TC04** | Driver posts ride (Hostel Q → CSED, 4 seats, ₹40) | Ride created with `available_seats = 4` | **PASS** (HTTP 201, `available_seats = 4`) |
| **TC05** | Search rides (`sp_get_ride_availability`) | Newly posted ride returned | **PASS** (HTTP 200, ride matched) |
| **TC06** | Book 1 seat then cancel booking | Seats change `4 → 3 → 4`; payment refunded | **PASS** (Triggers updated seats accurately) |
| **TC07** | **Concurrent Last-Seat Booking** (3 students simultaneously for 1 seat) | Exactly 1 succeeds (`201`), 2 blocked (`409`), `available_seats = 0` | **PASS** (1×201, 2×409, `available_seats = 0`) |
| **TC08** | Direct SQL update setting `available_seats = -1` or `9` | Trigger blocks negative / over-capacity update | **PASS** (`SQLSTATE '45000'` raised) |
| **TC09** | Verify OTP with wrong code (`0000`) then valid 4-digit OTP | Wrong rejected (`400`); valid accepted (`200`) | **PASS** (Passenger marked `boarded`) |
| **TC10** | Complete 4/4 ride (`PUT /api/rides/:id/complete`) | Ride completed; ₹40 settled as ₹10/seat | **PASS** (`collected_fare = ₹40.00`) |
| **TC11** | Student submits 5-star driver rating | Rating saved & `drivers.avg_rating` updated | **PASS** (HTTP 201, trigger recalculated avg) |
| **TC12** | Admin Dashboard & SQL Reports (`GET /api/admin/*`) | Live KPIs, 25-row Views & Joins returned | **PASS** (All views & joins verified) |

### 6.2 Results and Discussion
Every single test case (`TC01`–`TC12`) executed cleanly and passed against the live MySQL 8.4 database. Most importantly, **TC07** proved that InnoDB row-level locking (`SELECT ... FOR UPDATE`) inside `sp_book_ride` completely prevents race conditions on the last available seat, while **TC06** and **TC08** confirmed that database triggers enforce seat counts even outside the application layer.

### 6.3 Limitations
- Payment methods (`campus_wallet`, `upi`, `cash`) are recorded in the `payments` table without live bank gateway webhooks.
- Campus routing uses 25 predefined campus stops rather than live GPS map tracking.

---

## CHAPTER 7: CONCLUSION AND FUTURE SCOPE

### 7.1 Conclusion
**E-RIDESYNC** successfully solves the campus electric ride-pooling problem for **Thapar Institute of Engineering and Technology (TIET)** while demonstrating practical mastery of DBMS concepts. The 9-table 3NF schema eliminates redundancy, foreign keys and `CHECK` constraints preserve data validity, triggers automate seat management and driver ratings, stored procedures and views simplify complex queries, and ACID transactions (`SELECT ... FOR UPDATE`) prevent concurrent overbooking.

### 7.2 Future Scope
- Live GPS tracking of campus electric shuttles using WebSockets.
- Real-time UPI / TIET Student Smart ID payment gateway integration.
- Automated peak-hour shuttle scheduling based on historical `vw_admin_reports` demand.
- Scheduled automated MySQL backups and audit logging.

---

## REFERENCES

1. A. Silberschatz, H. F. Korth, and S. Sudarshan, *Database System Concepts*, 7th ed., McGraw-Hill Education.
2. R. Elmasri and S. B. Navathe, *Fundamentals of Database Systems*, 7th ed., Pearson Education.
3. Oracle Corporation, *MySQL 8.4 Reference Manual* — InnoDB Locking, Triggers, Views, and Stored Routines, https://dev.mysql.com/doc/refman/8.4/en/.
4. React Documentation (https://react.dev/) & Express.js Documentation (https://expressjs.com/).

---

## APPENDIX A: SQL SCRIPTS

Execute the SQL scripts in `database/` in the following exact order:
1. `database/schema.sql` — Creates `eridesync_db` and all 9 normalized tables (`users`, `drivers`, `vehicles`, `locations`, `rides`, `bookings`, `payments`, `otp_verifications`, `ratings`).
2. `database/triggers.sql` — Creates `trg_booking_after_insert`, `trg_booking_after_cancel`, `trg_rides_before_insert_seats`, `trg_rides_before_update_seats`, and `trg_rating_after_insert`.
3. `database/views.sql` — Creates `vw_available_rides`, `vw_student_booking_history`, `vw_driver_trip_history`, and `vw_admin_reports`.
4. `database/procedures.sql` — Creates `sp_book_ride`, `sp_cancel_booking`, `sp_get_ride_availability`, `sp_complete_ride`, and `sp_generate_admin_report`.
5. `database/seed.sql` — Populates 25 TIET locations, 12 students, 3 drivers, 3 EVs, 12 rides, 12 bookings, OTPs, payments, and ratings.

*(Note: `schema.sql` begins with `DROP DATABASE IF EXISTS eridesync_db;` for clean fresh setup — remove or comment that line if deploying onto an existing production database.)*

---

## APPENDIX B: SCREENSHOTS

Insert captured application and MySQL Workbench/CLI screenshots here for final printed submission:
1. **Figure B.1:** Landing Page (`http://localhost:5173`) showing E-RIDESYNC Hero & Team Details.
2. **Figure B.2:** Student Dashboard (`http://localhost:5173/dashboard`) showing Active Booking & 4-Digit Boarding OTP.
3. **Figure B.3:** Ride Details (`http://localhost:5173/rides/1`) showing ₹10 Pooled Fare & Partial-Fill Policy.
4. **Figure B.4:** Driver Dashboard (`http://localhost:5173/driver`) showing OTP Verification & Complete Trip controls.
5. **Figure B.5:** Admin Control Center (`http://localhost:5173/admin`) showing KPIs, Campus Traffic Bars & SQL Join Tabs.
6. **Figure B.6:** Terminal output of `node src/scripts/testE2E.js` showing all 12 E2E & Concurrency tests passing.
