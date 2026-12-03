# E-RIDESYNC — Entity-Relationship (ER) Diagram

**Project:** E-RIDESYNC – An Intelligent Campus E-Ride Pooling & Management System  
**Institution:** Thapar Institute of Engineering and Technology (TIET)  
**Subject:** Database Management System (DBMS) — MCA Lab Evaluation  
**Team:** Sakshi Goyal (`2026010102`) & Shreeya Bhatia (`2026010111`)

---

## 1. Mermaid ER Diagram (9 Normalized Entities)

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

    USERS {
        int user_id PK
        varchar full_name
        varchar roll_number UK
        varchar email UK
        varchar phone
        varchar password_hash
        enum role
        varchar department
        tinyint is_active
        timestamp created_at
    }

    DRIVERS {
        int driver_id PK
        int user_id FK,UK
        varchar license_number UK
        varchar badge_code UK
        int experience_years
        enum verification_status
        decimal avg_rating
        int total_trips
    }

    VEHICLES {
        int vehicle_id PK
        int driver_id FK
        varchar vehicle_number UK
        varchar vehicle_model
        enum vehicle_type
        int capacity
        enum battery_status
        tinyint is_active
    }

    LOCATIONS {
        int location_id PK
        varchar location_name UK
        varchar location_code UK
        enum zone_type
        varchar description
        tinyint is_active
    }

    RIDES {
        int ride_id PK
        int driver_id FK
        int vehicle_id FK
        int pickup_location_id FK
        int drop_location_id FK
        datetime departure_time
        int total_seats
        int available_seats
        decimal total_trip_fare
        enum status
        varchar notes
    }

    BOOKINGS {
        int booking_id PK
        int ride_id FK
        int student_id FK
        int seats_booked
        decimal fare_amount
        varchar fare_policy_note
        enum booking_status
        timestamp booked_at
        timestamp cancelled_at
    }

    PAYMENTS {
        int payment_id PK
        int booking_id FK,UK
        int user_id FK
        decimal amount
        enum payment_method
        enum payment_status
        varchar transaction_ref UK
        timestamp paid_at
    }

    OTP_VERIFICATIONS {
        int otp_id PK
        int booking_id FK,UK
        char otp_code
        tinyint is_verified
        int verified_by_driver_id FK
        timestamp verified_at
        datetime expires_at
    }

    RATINGS {
        int rating_id PK
        int booking_id FK,UK
        int ride_id FK
        int student_id FK
        int driver_id FK
        int rating_value
        varchar review_comment
        timestamp created_at
    }
```

---

## 2. Relationship Cardinality Matrix

| Relationship | Parent Entity | Child Entity | Cardinality | Foreign Key & Referential Action |
|---|---|---|---|---|
| User → Driver | `users` | `drivers` | 1 : 0..1 | `drivers.user_id` → `users.user_id` (`ON DELETE CASCADE`) |
| Driver → Vehicle | `drivers` | `vehicles` | 1 : N | `vehicles.driver_id` → `drivers.driver_id` (`ON DELETE RESTRICT`) |
| Driver → Ride | `drivers` | `rides` | 1 : N | `rides.driver_id` → `drivers.driver_id` (`ON DELETE RESTRICT`) |
| Vehicle → Ride | `vehicles` | `rides` | 1 : N | `rides.vehicle_id` → `vehicles.vehicle_id` (`ON DELETE RESTRICT`) |
| Location → Ride (Pickup) | `locations` | `rides` | 1 : N | `rides.pickup_location_id` → `locations.location_id` (`ON DELETE RESTRICT`) |
| Location → Ride (Drop) | `locations` | `rides` | 1 : N | `rides.drop_location_id` → `locations.location_id` (`ON DELETE RESTRICT`) |
| Ride → Booking | `rides` | `bookings` | 1 : N | `bookings.ride_id` → `rides.ride_id` (`ON DELETE RESTRICT`) |
| Student → Booking | `users` | `bookings` | 1 : N | `bookings.student_id` → `users.user_id` (`ON DELETE RESTRICT`) |
| Booking → Payment | `bookings` | `payments` | 1 : 1 | `payments.booking_id` → `bookings.booking_id` (`UNIQUE`, `ON DELETE CASCADE`) |
| Booking → OTP | `bookings` | `otp_verifications` | 1 : 1 | `otp_verifications.booking_id` → `bookings.booking_id` (`UNIQUE`, `ON DELETE CASCADE`) |
| Booking → Rating | `bookings` | `ratings` | 1 : 0..1 | `ratings.booking_id` → `bookings.booking_id` (`UNIQUE`, `ON DELETE CASCADE`) |
