# E-RIDESYNC — Database Design & 3NF Normalization Guide

**Authors:** Sakshi Goyal (`2026010102`) & Shreeya Bhatia (`2026010111`)  
**Database:** `eridesync_db` (MySQL 8.4, InnoDB Storage Engine)

---

## 1. Normalization Walkthrough (1NF → 2NF → 3NF)

### Step 0: Unnormalized Form (UNF)
Imagine storing all campus ride booking data in a single flat spreadsheet:
`RideBookingFlat(booking_id, student_name, roll_number, student_email, driver_name, license_no, vehicle_no, vehicle_capacity, pickup_name, drop_name, departure_time, seats_booked, fare_amount, otp_code, payment_status, rating_values_list)`

Problems in UNF:
- Repeating groups (`rating_values_list` or multiple bookings per ride).
- Massive duplication of student, driver, vehicle, and campus location strings.
- **Insertion Anomaly:** Cannot add a new campus stop (e.g., `TSLAS`) or a new vehicle unless a booking exists.
- **Update Anomaly:** Changing a vehicle's battery status or driver's license requires updating hundreds of booking rows.
- **Deletion Anomaly:** Deleting a cancelled booking could erase the only record of a vehicle or location.

### Step 1: First Normal Form (1NF)
- Every attribute is **atomic** (single-valued; no comma-separated lists or repeating groups).
- Each table has a well-defined **Primary Key** (`user_id`, `driver_id`, `vehicle_id`, `location_id`, `ride_id`, `booking_id`, `payment_id`, `otp_id`, `rating_id`).
- Composite M:N relationship between `users` (students) and `rides` is resolved into the associative `bookings` table.

### Step 2: Second Normal Form (2NF)
- All tables are in 1NF and use single-column surrogate Primary Keys (`*_id`), eliminating any **partial functional dependencies** on part of a composite key.
- Example: `fare_amount` and `seats_booked` in `bookings` depend fully on `booking_id`, whereas `total_trip_fare` and `departure_time` depend on `ride_id` (kept in `rides`), and `full_name` depends on `user_id` (kept in `users`).

### Step 3: Third Normal Form (3NF)
A relation is in 3NF if it is in 2NF and has **no transitive dependencies** (every non-key attribute depends directly on the primary key, and not on another non-key attribute):
- `drivers` separated from `users` so `license_number` and `badge_code` do not create NULLs or transitive dependencies for students/admins.
- `vehicles` separated from `drivers` and `rides` so `capacity` and `vehicle_model` depend solely on `vehicle_id` (not on `ride_id`).
- `locations` separated from `rides` so `location_name` and `zone_type` depend solely on `location_id` (not duplicated across every ride row).
- `payments`, `otp_verifications`, and `ratings` separated 1:1 from `bookings` so payment references (`transaction_ref`), OTP tokens (`otp_code`, `verified_by_driver_id`), and feedback (`rating_value`) depend strictly on their own entity keys.

---

## 2. Database Triggers (`database/triggers.sql`)

| Trigger Name | Event & Timing | Purpose |
|---|---|---|
| `trg_booking_after_insert` | `AFTER INSERT ON bookings` | Automatically decrements `rides.available_seats` by `NEW.seats_booked` for confirmed/boarded bookings. |
| `trg_booking_after_cancel` | `AFTER UPDATE ON bookings` | Automatically restores `rides.available_seats` by `OLD.seats_booked` when status transitions to `'cancelled'`. |
| `trg_rides_before_insert_seats` | `BEFORE INSERT ON rides` | Enforces `1 <= total_seats <= vehicle.capacity` and `0 <= available_seats <= total_seats`. |
| `trg_rides_before_update_seats` | `BEFORE UPDATE ON rides` | Blocks negative `available_seats` (`< 0`) and blocks `available_seats > vehicle.capacity` via `SIGNAL SQLSTATE '45000'`. |
| `trg_rating_after_insert` | `AFTER INSERT ON ratings` | Automatically recalculates `drivers.avg_rating` whenever a student submits a new rating. |

---

## 3. Transactions & ACID Concurrency Control

In `sp_book_ride` (`database/procedures.sql`):
- **Atomicity:** `START TRANSACTION` wraps `bookings` insert + trigger seat decrement + `otp_verifications` insert + `payments` insert; `EXIT HANDLER FOR SQLEXCEPTION` executes `ROLLBACK`.
- **Consistency:** CHECK constraints and `BEFORE UPDATE` triggers prevent negative seats or invalid fare/seat totals.
- **Isolation:** `SELECT ... FROM rides ... FOR UPDATE` acquires an InnoDB exclusive row lock on the target `ride_id`, serializing concurrent requests for the last available seat so only one student succeeds and concurrent callers receive an insufficient-seats error (`HTTP 409`).
- **Durability:** Once `COMMIT` returns, InnoDB persists all records to disk.

---

## 4. Stored Procedures & Views

- **Stored Procedures (`database/procedures.sql`):**
  1. `sp_book_ride` — ACID seat booking with `FOR UPDATE` locking, OTP generation, and payment record.
  2. `sp_cancel_booking` — Atomic cancellation, trigger seat restoration, and payment refund.
  3. `sp_get_ride_availability` — Parameterized ride search filtering pickup, drop, date, and minimum seats.
  4. `sp_complete_ride` — Settles equal fare split across occupied seats (`₹40 / 4 = ₹10` for full pool; transparent `₹40 / k` for partial fill) and marks ride completed.
  5. `sp_generate_admin_report` — Multi-result KPI totals and `GROUP BY` + `HAVING` campus pickup analytics.

- **Database Views (`database/views.sql`):**
  1. `vw_available_rides`
  2. `vw_student_booking_history`
  3. `vw_driver_trip_history`
  4. `vw_admin_reports`
