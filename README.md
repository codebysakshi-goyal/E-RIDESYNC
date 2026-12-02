# E-RIDESYNC — Intelligent Campus E-Ride Pooling & Management System

**Institution:** Thapar Institute of Engineering and Technology (TIET)  
**Subject:** Database Management System (DBMS) — MCA Lab Evaluation  
**Team Members:**
- **Sakshi Goyal** (Roll Number: `2026010102`)
- **Shreeya Bhatia** (Roll Number: `2026010111`)
  (link;http://localhost:5173/) 
---

## Project Overview

E-RIDESYNC is a full-stack campus electric ride pooling platform connecting 25 predefined TIET locations (`Hostel A`–`Hostel T`, `CSED`, `TSLAS`, `COS`, `Sports Complex`, `Campus Gates`). It allows drivers to post 4-seat electric shuttle trips (₹40 total trip fare), students to search and book seats atomically (₹10/seat at full 4-passenger pool, with transparent partial-fill equal-split settlement), drivers to verify 4-digit boarding OTPs and complete trips, students to rate drivers, and admins to inspect live campus traffic analytics.

### Key DBMS Features Implemented
- **3NF Relational Schema (9 Tables):** `users`, `drivers`, `vehicles`, `locations`, `rides`, `bookings`, `payments`, `otp_verifications`, `ratings`
- **SQL Triggers (5):** Auto seat decrement on booking, auto seat restoration on cancellation, negative/over-capacity seat guard (`SIGNAL SQLSTATE '45000'`), and automatic driver rating average recalculation.
- **ACID Transactions & Concurrency Control:** `START TRANSACTION` + `SELECT ... FOR UPDATE` row locking prevents two students from booking the same last seat simultaneously.
- **Stored Procedures (5):** `sp_book_ride`, `sp_cancel_booking`, `sp_get_ride_availability`, `sp_complete_ride`, `sp_generate_admin_report`.
- **Database Views (4):** `vw_available_rides`, `vw_student_booking_history`, `vw_driver_trip_history`, `vw_admin_reports`.
- **Joins & Aggregates:** `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, multi-table receipts, `COUNT()`, `SUM()`, `AVG()`, `MIN()`, `MAX()`, `GROUP BY`, and `HAVING`.

---

## Folder Structure

```text
e-ridesync/
├── backend/                # Express.js REST API, JWT Auth, MySQL2 pool, E2E tests
├── frontend/               # React.js + Vite + Tailwind CSS + Lucide icons
├── database/
│   ├── schema.sql          # 9-table 3NF schema with PK, FK, UNIQUE, CHECK, Indexes
│   ├── triggers.sql        # Seat management & rating recalculation triggers
│   ├── views.sql           # 4 reporting & operational SQL views
│   ├── procedures.sql      # 5 stored procedures with ACID row-locking transactions
│   └── seed.sql            # 25 locations, 12 students, 3 drivers, 3 EVs, 12 rides, 12 bookings
├── docs/
│   ├── ER_Diagram.md       # Mermaid ER diagram & cardinality table
│   ├── Database_Design.md  # 1NF -> 2NF -> 3NF proof, triggers, ACID transactions
│   └── Project_Report.md   # Complete 23-section MCA DBMS Project Report
├── README.md
└── .gitignore
```

---

## Sample Login Credentials (Demonstration & Evaluation)

| Role | Name | Roll Number / User ID | Password |
|---|---|---|---|
| **Student 1** | Sakshi Goyal | `2026010102` | `Student@123` |
| **Student 2** | Shreeya Bhatia | `2026010111` | `Student@123` |
| **Driver 1** | Rajesh Kumar | `DRV-101` | `Driver@123` |
| **Driver 2** | Harpreet Singh | `DRV-102` | `Driver@123` |
| **Admin** | TIET Transport Admin | `ADMIN-001` | `Admin@123` |

*(You can also click the quick-fill demo buttons on the `/login` page or register a brand-new student at `/register`.)*

---

## Step-by-Step Setup & Running in VS Code

### Prerequisites
- **Node.js** (v20 or v22 LTS recommended) & **npm**
- **MySQL Server** (8.0 / 8.4) running on port `3306`

### 1. Open Project in VS Code
1. Open VS Code → `File` → `Open Folder...` → select `e-ridesync`.
2. Open the integrated terminal (`Ctrl + ~`).

### 2. Initialize the MySQL Database
Run the 5 SQL scripts in order (`schema.sql` → `triggers.sql` → `views.sql` → `procedures.sql` → `seed.sql`):

**PowerShell (Windows):**
```powershell
Get-Content -Raw database\schema.sql | mysql -h 127.0.0.1 -u root
Get-Content -Raw database\triggers.sql | mysql -h 127.0.0.1 -u root
Get-Content -Raw database\views.sql | mysql -h 127.0.0.1 -u root
Get-Content -Raw database\procedures.sql | mysql -h 127.0.0.1 -u root
Get-Content -Raw database\seed.sql | mysql -h 127.0.0.1 -u root
```
*(Add `-p` if your MySQL root user has a password, and update `DB_PASSWORD` in `backend/.env` accordingly.)*

### 3. Configure & Start the Backend
```powershell
cd backend
npm install
# Verify backend/.env matches your MySQL credentials (default: root, empty password, port 3306)
npm start
```
The API runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 4. Configure & Start the Frontend (in a second VS Code terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 5. Run End-to-End & Concurrency Verification Tests
```powershell
cd backend
node src/scripts/testE2E.js
```
This tests registration, JWT login, ride creation, ride search, booking/cancellation triggers, concurrent last-seat race locking, OTP verification, ₹40/4 fare settlement, driver ratings, and admin SQL reports.
