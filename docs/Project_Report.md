# THAPAR INSTITUTE OF ENGINEERING AND TECHNOLOGY (TIET), PATIALA
## MCA DATABASE MANAGEMENT SYSTEM (DBMS) LAB EVALUATION REPORT

---

## 1. COVER PAGE

<div align="center">

# **E-RIDESYNC**
### *An Intelligent Campus E-Ride Pooling & Management System*

**Course / Subject:** Database Management System (DBMS)  
**Academic Level:** Master of Computer Applications (MCA)  
**Purpose:** DBMS Laboratory Evaluation Project  
**Target Campus:** Thapar Institute of Engineering and Technology (TIET), Patiala  

---

### **Submitted By**

| Student | Name | Roll Number | Program |
|---|---|---|---|
| **Student 1** | **Sakshi Goyal** | `2026010102` | MCA |
| **Student 2** | **Shreeya Bhatia** | `2026010111` | MCA |

</div>

---

## 2. STUDENT DETAILS

- **Student 1:** Sakshi Goyal (Roll Number: `2026010102`) — Database Schema Design, 3NF Normalization, Triggers, Stored Procedures, Views, and Full-Stack Integration.
- **Student 2:** Shreeya Bhatia (Roll Number: `2026010111`) — REST API Controllers, JWT & bcrypt Security Layer, React/Tailwind Frontend UI, Testing & Documentation.
- **Project Name:** E-RIDESYNC
- **Subject:** Database Management System (DBMS)
- **Academic Level:** MCA
- **Purpose:** DBMS Lab Evaluation

---

## 3. ABSTRACT

**E-RIDESYNC** is a production-ready, full-stack campus electric ride-pooling and fleet management platform engineered specifically for the **Thapar Institute of Engineering and Technology (TIET)** campus. With 20 residential hostels (`Hostel A` through `Hostel T`) and key academic/campus hubs (`CSED`, `TSLAS`, `COS`, `Sports Complex`, and `Campus Gates`), students require fast, affordable, zero-emission shared mobility across campus.

The system is architected on a three-tier stack: **React.js + Vite + Tailwind CSS** on the frontend, **Node.js + Express.js** on the backend, and **MySQL 8.4 (InnoDB)** as the relational database engine. At its core lies a **3NF normalized schema of 9 interconnected tables** enforcing entity, domain, and referential integrity through primary keys, foreign keys, `UNIQUE`, and `CHECK` constraints. Concurrency hazards—specifically two students racing to book the last available seat—are prevented through **ACID transactions** using `START TRANSACTION` and pessimistic row-level locking (`SELECT ... FOR UPDATE`). Automated seat management and driver rating recalculation are enforced at the database layer via **5 SQL triggers**, supported by **5 stored procedures**, **4 database views**, and analytical **SQL joins and `GROUP BY`/`HAVING` aggregations**. A standard ₹40 campus trip is fairly divided among 4 passengers at ₹10 each, secured with unique 4-digit boarding OTPs, bcrypt password hashing, and JWT role-based access control.

---

## 4. INTRODUCTION

Daily intra-campus travel at a large residential university like TIET peaks sharply before morning lectures (such as the 8:50 AM rush from `Hostel Q` to `CSED`). Electric campus shuttles and e-rickshaws operate continuously, yet without a real-time digital pooling platform, rides frequently depart with empty seats while students wait at hostel gates uncertain of availability or per-passenger pricing.

**E-RIDESYNC** replaces informal, uncoordinated boarding with an intelligent relational booking system:
1. Drivers register their electric vehicles and post scheduled campus trips with capacity and fixed trip fare (e.g., 4 seats, ₹40 total).
2. Students log in with their TIET roll numbers, search live schedules across 25 predefined campus stops, and reserve seats atomically.
3. Each confirmed reservation generates a unique 4-digit boarding OTP and payment record inside a single ACID transaction.
4. Drivers verify each student's 4-digit OTP at pickup, complete the trip to settle fares transparently, and receive 1–5 star ratings that automatically update their live average rating.
5. Campus administrators monitor real-time fleet KPIs, route demand, and SQL join/aggregate reports via the Admin Control Center.

---

## 5. PROBLEM STATEMENT

Informal campus e-rickshaw operations suffer from five key operational and data-management problems:
1. **No Real-Time Seat Visibility:** Students have no way to check seat availability from their hostels before walking to pickup points.
2. **Overbooking & Race Conditions:** Naive systems without row locking allow concurrent bookings to push available seats below zero.
3. **Fare Splitting Disputes:** Dividing a ₹40 trip fare across 4 passengers (₹10 each) vs. partially occupied rides (`₹40 / k` passengers) creates confusion when not explicitly calculated and recorded.
4. **Lack of Boarding Verification:** Anyone can claim a reserved seat without a verifiable boarding token (4-digit OTP).
5. **Zero Historical & Traffic Analytics:** Campus transport administrators lack structured relational records on popular pickup hubs, completed rides, cancellations, and driver ratings.

---

## 6. OBJECTIVES

- Implement roll-number-based student registration and login secured with `bcrypt` hashing and JWT authentication.
- Design a **3NF relational database** in MySQL with 9 normalized tables and strict constraints.
- Preload **25 TIET campus locations** (`Hostel A`–`Hostel T`, `CSED`, `TSLAS`, `COS`, `Sports Complex`, `Campus Gates`) for structured dropdown selection.
- Enforce **automated seat updates** and **capacity bounds** via MySQL triggers.
- Prevent **concurrent last-seat overbooking** using InnoDB ACID transactions (`START TRANSACTION`, `SELECT ... FOR UPDATE`, `COMMIT`, `ROLLBACK`).
- Implement **4-digit boarding OTP verification**, **trip completion fare settlement**, and **post-trip driver ratings**.
- Provide an **Admin Dashboard** demonstrating `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, `GROUP BY`, `HAVING`, aggregate functions, stored procedures, and views.

---

## 7. EXISTING SYSTEM

In the existing manual system at campus gates and hostel stands:
- Students physically queue or hail passing e-rickshaws with no advance reservation.
- Drivers have no digital manifest of boarded passengers or verified roll numbers.
- No relational database tracks rides, seat capacities, cancellations, or payments.
- Transport cell administrators cannot query high-demand routes or driver performance metrics.

---

## 8. PROPOSED SYSTEM

E-RIDESYNC introduces a centralized, role-based web platform connecting **Students**, **Drivers**, and **Campus Admins** over a normalized MySQL database:
- **Student Workflow:** Register/Login → Search Rides → Inspect Ride Details & Fare Policy → Book Seat Atomically → Receive 4-Digit Boarding OTP & Receipt → Cancel (if needed, restoring seats) or Board → Rate Driver after Trip Completion.
- **Driver Workflow:** Login → Post New Ride (Pickup, Drop, Time, Seats, ₹40 Fare) → View Booked Passengers → Verify 4-Digit Boarding OTP → Complete Trip (settling equal fare split) → View Live Ratings.
- **Admin Workflow:** Login → View 8 System KPIs → Inspect Popular Campus Pickups (`GROUP BY` + `HAVING`) → Explore Live Views & Multi-Table Joins.

---

## 9. FUNCTIONAL REQUIREMENTS

1. **Authentication & RBAC:** Student registration (`POST /api/auth/register`), roll-number login (`POST /api/auth/login`), JWT middleware, and role guards (`student`, `driver`, `admin`).
2. **Campus Location Lookup:** Fetch all 25 active TIET stops (`GET /api/locations`).
3. **Ride Publishing & Search:** Drivers create/update/cancel/delete/complete rides; students search by pickup, destination, date, and minimum seats via `sp_get_ride_availability`.
4. **Transactional Seat Booking:** `POST /api/bookings` invokes `sp_book_ride` to atomically book seats, decrement `available_seats`, generate a 4-digit OTP, and record payment.
5. **Cancellation & Seat Restoration:** `PUT /api/bookings/:id/cancel` invokes `sp_cancel_booking` to mark booking `cancelled`, trigger seat restoration, and mark payment `refunded`.
6. **Boarding OTP Verification:** `POST /api/driver/verify-otp` validates the student's 4-digit OTP and marks passenger `boarded`.
7. **Trip Completion & Transparent Fare Policy:** `PUT /api/rides/:id/complete` invokes `sp_complete_ride` to settle ₹10/seat for full 4-seat pools or equal `total_trip_fare / occupied_seats` split for partial pools.
8. **Driver Rating:** `POST /api/ratings` records 1–5 star feedback and triggers `drivers.avg_rating` recalculation.
9. **Admin Reporting:** `GET /api/admin/dashboard` and `GET /api/admin/reports` serve live KPIs and SQL join/aggregate tables.

---

## 10. NON-FUNCTIONAL REQUIREMENTS

- **ACID Guarantees:** All state-mutating multi-table operations execute inside InnoDB transactions.
- **Security:** `bcrypt` password hashing (10 salt rounds), signed JWT tokens, parameterized queries (`pool.execute` / `pool.query`) preventing SQL injection, Helmet security headers, and strict CORS.
- **Usability & Responsive UI:** Clean white background, TIET navy primary (`#0F2340`), and electric green accent (`#059669`) responsive across mobile and desktop screens.
- **Data Integrity:** Enforced independently in MySQL via `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`, and `BEFORE`/`AFTER` triggers.

---

## 11. TECHNOLOGY STACK

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React.js 18, Vite 7, Tailwind CSS 3 | Component-driven responsive SPA |
| **Routing & HTTP** | React Router DOM 7, Axios | Client-side routing & JWT interceptors |
| **Icons** | Lucide React | Clean vector UI iconography |
| **Backend** | Node.js 22 LTS, Express.js 4 | RESTful API server & middleware |
| **Security** | `bcrypt`, `jsonwebtoken`, `helmet`, `cors` | Password hashing, JWT auth, HTTP hardening |
| **Database** | MySQL 8.4 Community Server (`mysql2/promise`) | 3NF RDBMS, InnoDB locking, Triggers, Views, Procedures |

---

## 12. SYSTEM ARCHITECTURE

```text
+--------------------------------------------------------------------------+
|                    CLIENT TIER (React + Vite + Tailwind)                 |
|  Landing | Register | Login | StudentDashboard | Search | RideDetails    |
|  BookingConfirmation | DriverDashboard | AdminDashboard | Profile        |
+------------------------------------+-------------------------------------+
                                     | REST JSON + Bearer JWT (Axios)
                                     v
+--------------------------------------------------------------------------+
|                 APPLICATION TIER (Node.js + Express.js)                  |
|  /api/auth | /api/locations | /api/rides | /api/bookings | /api/driver   |
|  /api/ratings | /api/students | /api/admin                               |
|  Middleware: authenticateToken (JWT) -> authorizeRoles -> errorHandler   |
+------------------------------------+-------------------------------------+
                                     | mysql2/promise (Parameterized SQL)
                                     v
+--------------------------------------------------------------------------+
|                  DATA TIER (MySQL 8.4 - eridesync_db)                    |
|  9 Tables (3NF) | 5 Triggers | 5 Stored Procedures | 4 Views             |
|  InnoDB Row Locking: START TRANSACTION + SELECT ... FOR UPDATE           |
+--------------------------------------------------------------------------+
```

---

## 13. ER DIAGRAM

```mermaid
erDiagram
    USERS ||--o| DRIVERS : "has profile (1:0..1)"
    USERS ||--o{ BOOKINGS : "places (1:N)"
    USERS ||--o{ PAYMENTS : "makes (1:N)"
    USERS ||--o{ RATINGS : "submits (1:N)"

    DRIVERS ||--o{ VEHICLES : "operates (1:N)"
    DRIVERS ||--o{ RIDES : "drives (1:N)"
    DRIVERS ||--o{ RATINGS : "receives (1:N)"
    DRIVERS ||--o{ OTP_VERIFICATIONS : "verifies (1:N)"

    VEHICLES ||--o{ RIDES : "assigned to (1:N)"
    LOCATIONS ||--o{ RIDES : "pickup_location (1:N)"
    LOCATIONS ||--o{ RIDES : "drop_location (1:N)"

    RIDES ||--o{ BOOKINGS : "contains (1:N)"
    RIDES ||--o{ RATINGS : "evaluated via (1:N)"

    BOOKINGS ||--|| PAYMENTS : "settled by (1:1)"
    BOOKINGS ||--|| OTP_VERIFICATIONS : "secured by (1:1)"
    BOOKINGS ||--o| RATINGS : "generates (1:0..1)"
```

*(Full entity attributes and foreign key actions are documented in [ER_Diagram.md](./ER_Diagram.md).)*

---

## 14. RELATIONAL SCHEMA (9 TABLES)

1. **`users`**(`user_id` PK, `full_name`, `roll_number` UK, `email` UK, `phone`, `password_hash`, `role`, `department`, `is_active`, `created_at`, `updated_at`)
2. **`drivers`**(`driver_id` PK, `user_id` FK UK, `license_number` UK, `badge_code` UK, `experience_years`, `verification_status`, `avg_rating`, `total_trips`, `created_at`)
3. **`vehicles`**(`vehicle_id` PK, `driver_id` FK, `vehicle_number` UK, `vehicle_model`, `vehicle_type`, `capacity`, `battery_status`, `is_active`, `created_at`)
4. **`locations`**(`location_id` PK, `location_name` UK, `location_code` UK, `zone_type`, `description`, `is_active`)
5. **`rides`**(`ride_id` PK, `driver_id` FK, `vehicle_id` FK, `pickup_location_id` FK, `drop_location_id` FK, `departure_time`, `total_seats`, `available_seats`, `total_trip_fare`, `status`, `notes`, `created_at`, `updated_at`)
6. **`bookings`**(`booking_id` PK, `ride_id` FK, `student_id` FK, `seats_booked`, `fare_amount`, `fare_policy_note`, `booking_status`, `booked_at`, `cancelled_at`, `cancellation_reason`)
7. **`payments`**(`payment_id` PK, `booking_id` FK UK, `user_id` FK, `amount`, `payment_method`, `payment_status`, `transaction_ref` UK, `paid_at`, `created_at`)
8. **`otp_verifications`**(`otp_id` PK, `booking_id` FK UK, `otp_code`, `is_verified`, `verified_by_driver_id` FK, `verified_at`, `expires_at`, `created_at`)
9. **`ratings`**(`rating_id` PK, `booking_id` FK UK, `ride_id` FK, `student_id` FK, `driver_id` FK, `rating_value`, `review_comment`, `created_at`)

---

## 15. NORMALIZATION UP TO 3NF

| Normal Form | Condition Satisfied in E-RIDESYNC | Anomalies Eliminated |
|---|---|---|
| **1NF** | Atomic attributes only; no repeating groups; every table has an explicit Primary Key; M:N `students–rides` resolved via `bookings`. | Eliminates multi-valued attribute lists. |
| **2NF** | Single-column surrogate PKs (`*_id`) guarantee full functional dependency of every non-key attribute on the entire PK. | Eliminates partial dependencies (e.g., ride fare kept in `rides`, not `bookings`). |
| **3NF** | Zero transitive dependencies: `drivers` separated from `users`; `vehicles` separated from `drivers`/`rides`; `locations` normalized from `rides`; `payments`, `otp_verifications`, and `ratings` separated 1:1 from `bookings`. | Eliminates insertion, update, and deletion anomalies across locations, vehicles, drivers, and receipts. |

---

## 16. SQL QUERIES (JOINS, AGGREGATES, VIEWS, PROCEDURES)

### A. Multi-Table `INNER JOIN` (Consolidated Trip Receipt)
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

### B. `LEFT JOIN` (Campus Location Coverage Including Zero-Ride Stops)
```sql
SELECT l.location_id, l.location_name, l.zone_type,
       COUNT(r.ride_id) AS outgoing_rides,
       COALESCE(SUM(r.total_seats - r.available_seats), 0) AS seats_booked_from_here
FROM locations l
LEFT JOIN rides r ON l.location_id = r.pickup_location_id
GROUP BY l.location_id, l.location_name, l.zone_type;
```

### C. `RIGHT JOIN` (All Rides Including Unbooked Capacity)
```sql
SELECT r.ride_id, lp.location_name AS pickup_location, ld.location_name AS drop_location,
       r.available_seats, r.total_seats, COUNT(b.booking_id) AS booking_records
FROM bookings b
RIGHT JOIN rides r ON b.ride_id = r.ride_id
INNER JOIN locations lp ON r.pickup_location_id = lp.location_id
INNER JOIN locations ld ON r.drop_location_id = ld.location_id
GROUP BY r.ride_id, lp.location_name, ld.location_name, r.available_seats, r.total_seats;
```

### D. `GROUP BY` + `HAVING` + Aggregates (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`)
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

### E. Views & Stored Procedures
- **Views (`database/views.sql`):** `vw_available_rides`, `vw_student_booking_history`, `vw_driver_trip_history`, `vw_admin_reports`.
- **Procedures (`database/procedures.sql`):** `sp_book_ride`, `sp_cancel_booking`, `sp_get_ride_availability`, `sp_complete_ride`, `sp_generate_admin_report`.

---

## 17. TRIGGERS

Defined in `database/triggers.sql`:
1. **`trg_booking_after_insert` (`AFTER INSERT ON bookings`):** Automatically executes `UPDATE rides SET available_seats = available_seats - NEW.seats_booked`.
2. **`trg_booking_after_cancel` (`AFTER UPDATE ON bookings`):** When status changes from `confirmed`/`boarded` to `cancelled`, restores `available_seats = available_seats + OLD.seats_booked`.
3. **`trg_rides_before_insert_seats` & `trg_rides_before_update_seats` (`BEFORE INSERT/UPDATE ON rides`):** Verifies `0 <= available_seats <= vehicle.capacity` and raises `SQLSTATE '45000'` if violated.
4. **`trg_rating_after_insert` (`AFTER INSERT ON ratings`):** Recalculates `drivers.avg_rating` automatically.

---

## 18. TRANSACTIONS AND ACID PROPERTIES

Inside `sp_book_ride`:
- **Atomicity:** `START TRANSACTION` groups booking insert, trigger seat decrement, OTP creation, and payment insertion; `EXIT HANDLER FOR SQLEXCEPTION` invokes `ROLLBACK` on any failure.
- **Consistency:** `CHECK` constraints and triggers guarantee `available_seats` never drops below `0` or exceeds capacity.
- **Isolation:** `SELECT ... FROM rides ... FOR UPDATE` places an exclusive InnoDB row lock on the target `ride_id`, serializing concurrent requests for the final seat.
- **Durability:** Upon `COMMIT`, InnoDB persists all transaction logs to disk.

---

## 19. APPLICATION SCREENS & WORKFLOW WALKTHROUGH

1. **Landing Page (`/`):** Hero banner with live ₹10 sample Hostel Q → CSED pool card, About section, 4-step workflow, DBMS features, and Team Details (`Sakshi Goyal 2026010102`, `Shreeya Bhatia 2026010111`).
2. **Registration & Login (`/register`, `/login`):** Roll-number auth with bcrypt & JWT plus one-click evaluator demo autofill buttons.
3. **Student Dashboard (`/dashboard`):** Quick campus search, active bookings with highlighted 4-digit OTP cards, upcoming rides, booking history, and driver rating modal.
4. **Search Rides & Ride Details (`/search`, `/rides/:id`):** 25-stop dropdown filters, live seat occupancy blocks, driver/vehicle details, transparent fare-sharing notice, and ACID booking button.
5. **Booking Confirmation (`/bookings/:id`):** Printable trip receipt, transaction ID, 4-digit boarding OTP, and cancel button.
6. **Driver Dashboard (`/driver`):** Post rides, manage passenger manifests, verify 4-digit OTPs, complete trips, and review ratings.
7. **Admin Dashboard (`/admin`):** 8 live KPI cards, popular pickup bar charts, and interactive tabs for Views, `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, and `GROUP BY`/`HAVING` driver aggregates.
8. **Profile Page (`/profile`):** Editable user details, ride stats, booking history, and ratings given.

---

## 20. TESTING

### Automated E2E & Concurrency Test Results (`node src/scripts/testE2E.js`)

| # | Test Scenario | Expected Outcome | Observed Result |
|---|---|---|---|
| 1 | Health & MySQL Pool | HTTP 200 & DB ping | **PASS** |
| 2 | Student Registration | HTTP 201, bcrypt hash, JWT returned | **PASS** |
| 3 | Multi-Role Login | Student, Driver, Admin JWT login | **PASS** |
| 4 | Ride Creation | Driver posts Ride (Hostel Q → CSED, 4 seats, ₹40) | **PASS** |
| 5 | Ride Search | `sp_get_ride_availability` returns matching ride | **PASS** |
| 6 | Booking & Cancel Triggers | `available_seats`: `4 → 3 → 4`; payment refunded | **PASS** |
| 7 | **Concurrent Last-Seat Race** | 3 simultaneous students for 1 seat → 1 wins, 2 rejected | **PASS (1×201, 2×409, seats=0)** |
| 8 | Trigger 3 Capacity Guard | Negative (`-1`) & over-capacity (`9`) updates blocked | **PASS (`SQLSTATE 45000`)** |
| 9 | OTP Verification | Wrong OTP rejected (`400`), valid OTP accepted (`200`) | **PASS** |
| 10 | Trip Completion & Split | 4/4 seats settled at ₹10 each (₹40 total) | **PASS** |
| 11 | Rating & Avg Trigger | Rating saved & `drivers.avg_rating` recalculated | **PASS** |
| 12 | Admin Dashboard & Reports | KPIs + 25-row Views + Joins + `GROUP BY/HAVING` | **PASS** |

---

## 21. LIMITATIONS

- Payment records (`campus_wallet`, `upi`, `cash`) are persisted inside the relational `payments` table without live external bank gateway callbacks.
- Routes connect 25 predefined campus stops rather than continuous GPS telemetry.

---

## 22. FUTURE SCOPE

- Real-time WebSocket GPS shuttle tracking on a TIET campus map.
- Integration with TIET Smart ID Wallet / UPI payment webhooks.
- Automated peak-hour demand forecasting from `vw_admin_reports` historical data.

---

## 23. CONCLUSION

**E-RIDESYNC** delivers a complete, working, full-stack university e-ride pooling platform where theoretical DBMS concepts—3NF normalization, foreign key integrity, triggers, stored procedures, views, SQL joins, aggregate analytics, and ACID row-locking transactions—operate together in a real MySQL 8.4 + Express + React application ready for MCA DBMS laboratory evaluation.
