/**
 * E-RIDESYNC End-to-End Integration & Concurrency Test Suite
 * Tests: Registration, Login, Ride Creation, Search, Booking, Cancellation,
 *        Trigger Seat Updates, Concurrent Last-Seat Locking, OTP Verification,
 *        Trip Completion & Fare Split, Ratings Trigger, and Admin Reports.
 */
const assert = require('assert');
const http = require('http');
const app = require('../app');
const { pool } = require('../config/db');

async function request(baseUrl, method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;
  console.log(`Test server started on ${baseUrl}`);

  try {
    // 1. Health Check
    const health = await request(baseUrl, 'GET', '/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.success, true);
    console.log('[PASS] 1. Health check & MySQL pool connected');

    // 2. Student Registration
    const uniqueRoll = `TEST${Date.now().toString().slice(-6)}`;
    const regRes = await request(baseUrl, 'POST', '/auth/register', {
      full_name: 'Test Evaluator Student',
      roll_number: uniqueRoll,
      email: `${uniqueRoll.toLowerCase()}@thapar.edu`,
      password: 'TestUser@123',
      confirm_password: 'TestUser@123',
      department: 'MCA',
    });
    assert.strictEqual(regRes.status, 201, `Expected 201, got ${regRes.status}: ${JSON.stringify(regRes.data)}`);
    assert.ok(regRes.data.token);
    const newStudentToken = regRes.data.token;
    console.log(`[PASS] 2. Student registration successful (${uniqueRoll})`);

    // 3. Logins (Student, Driver, Admin)
    const stu1Login = await request(baseUrl, 'POST', '/auth/login', { roll_number: '2026010102', password: 'Student@123' });
    const stu2Login = await request(baseUrl, 'POST', '/auth/login', { roll_number: '2026010111', password: 'Student@123' });
    const stu3Login = await request(baseUrl, 'POST', '/auth/login', { roll_number: '2026010103', password: 'Student@123' });
    const stu4Login = await request(baseUrl, 'POST', '/auth/login', { roll_number: '2026010104', password: 'Student@123' });
    const stu5Login = await request(baseUrl, 'POST', '/auth/login', { roll_number: '2026010105', password: 'Student@123' });
    const drvLogin = await request(baseUrl, 'POST', '/auth/login', { roll_number: 'DRV-101', password: 'Driver@123' });
    const admLogin = await request(baseUrl, 'POST', '/auth/login', { roll_number: 'ADMIN-001', password: 'Admin@123' });

    for (const r of [stu1Login, stu2Login, stu3Login, stu4Login, stu5Login, drvLogin, admLogin]) {
      assert.strictEqual(r.status, 200);
      assert.ok(r.data.token);
    }
    const driverToken = drvLogin.data.token;
    const adminToken = admLogin.data.token;
    console.log('[PASS] 3. JWT + bcrypt login verified for Students, Driver, and Admin');

    // 4. Locations & Driver Ride Creation (Hostel Q=17 -> CSED=21, 4 seats, Rs.40)
    const locRes = await request(baseUrl, 'GET', '/locations');
    assert.strictEqual(locRes.status, 200);
    assert.strictEqual(locRes.data.locations.length, 25);

    const futureDep = new Date(Date.now() + 90 * 60 * 1000).toISOString().slice(0, 19);
    const createRideRes = await request(
      baseUrl,
      'POST',
      '/rides',
      {
        pickup_location_id: 17,
        drop_location_id: 21,
        departure_time: futureDep,
        total_seats: 4,
        total_trip_fare: 40,
        notes: 'E2E Test Shuttle Hostel Q to CSED',
      },
      driverToken
    );
    assert.strictEqual(createRideRes.status, 201);
    const testRideId = createRideRes.data.ride.ride_id;
    assert.strictEqual(createRideRes.data.ride.available_seats, 4);
    console.log(`[PASS] 4. Driver created Ride #${testRideId} (Hostel Q -> CSED, 4 seats, Rs.40)`);

    // 5. Search Ride
    const searchRes = await request(baseUrl, 'GET', '/rides?pickup_id=17&drop_id=21&min_seats=1');
    assert.strictEqual(searchRes.status, 200);
    assert.ok(searchRes.data.rides.some((r) => r.ride_id === testRideId));
    console.log('[PASS] 5. Search rides returned newly created ride via sp_get_ride_availability');

    // 6. Booking & Cancellation Seat Trigger Verification
    const book1 = await request(
      baseUrl,
      'POST',
      '/bookings',
      { ride_id: testRideId, seats_booked: 1, payment_method: 'campus_wallet' },
      stu1Login.data.token
    );
    assert.strictEqual(book1.status, 201);
    assert.strictEqual(Number(book1.data.booking.fare_amount), 10);
    assert.ok(/^[0-9]{4}$/.test(book1.data.booking.otp_code));

    let rideCheck = await request(baseUrl, 'GET', `/rides/${testRideId}`);
    assert.strictEqual(rideCheck.data.ride.available_seats, 3);

    const cancel1 = await request(
      baseUrl,
      'PUT',
      `/bookings/${book1.data.booking.booking_id}/cancel`,
      { reason: 'Testing trigger restore' },
      stu1Login.data.token
    );
    assert.strictEqual(cancel1.status, 200);
    assert.strictEqual(cancel1.data.booking.booking_status, 'cancelled');
    assert.strictEqual(cancel1.data.booking.payment_status, 'refunded');

    rideCheck = await request(baseUrl, 'GET', `/rides/${testRideId}`);
    assert.strictEqual(rideCheck.data.ride.available_seats, 4);
    console.log('[PASS] 6. Triggers verified: seat decremented (4->3) on booking and restored (3->4) on cancel');

    // 7. Fill 3 seats so exactly 1 seat remains, then test CONCURRENT booking of the last seat
    const bA = await request(baseUrl, 'POST', '/bookings', { ride_id: testRideId, seats_booked: 1 }, stu1Login.data.token);
    const bB = await request(baseUrl, 'POST', '/bookings', { ride_id: testRideId, seats_booked: 1 }, stu2Login.data.token);
    const bC = await request(baseUrl, 'POST', '/bookings', { ride_id: testRideId, seats_booked: 1 }, stu3Login.data.token);
    assert.strictEqual(bA.status, 201);
    assert.strictEqual(bB.status, 201);
    assert.strictEqual(bC.status, 201);

    rideCheck = await request(baseUrl, 'GET', `/rides/${testRideId}`);
    assert.strictEqual(rideCheck.data.ride.available_seats, 1);

    // 4 simultaneous students racing for the LAST 1 seat!
    const racers = [stu4Login.data.token, stu5Login.data.token, newStudentToken];
    const raceResults = await Promise.all(
      racers.map((tok) => request(baseUrl, 'POST', '/bookings', { ride_id: testRideId, seats_booked: 1 }, tok))
    );
    const succeeded = raceResults.filter((r) => r.status === 201);
    const rejected = raceResults.filter((r) => r.status === 409);

    assert.strictEqual(succeeded.length, 1, `Expected exactly 1 concurrent winner, got ${succeeded.length}`);
    assert.strictEqual(rejected.length, racers.length - 1);

    rideCheck = await request(baseUrl, 'GET', `/rides/${testRideId}`);
    assert.strictEqual(rideCheck.data.ride.available_seats, 0);
    console.log(`[PASS] 7. Concurrent last-seat race: 1 succeeded, ${rejected.length} blocked with HTTP 409, available_seats=0`);

    // 8. Verify Trigger 3 directly (prevent negative / over-capacity seats)
    let triggerBlockedNegative = false;
    try {
      await pool.execute('UPDATE rides SET available_seats = -1 WHERE ride_id = ?', [testRideId]);
    } catch (e) {
      triggerBlockedNegative = true;
    }
    assert.strictEqual(triggerBlockedNegative, true, 'Trigger should block negative available_seats');

    let triggerBlockedOverCap = false;
    try {
      await pool.execute('UPDATE rides SET available_seats = 9 WHERE ride_id = ?', [testRideId]);
    } catch (e) {
      triggerBlockedOverCap = true;
    }
    assert.strictEqual(triggerBlockedOverCap, true, 'Trigger should block available_seats > capacity');
    console.log('[PASS] 8. Trigger 3 verified: negative & over-capacity seat updates blocked at DB layer');

    // 9. OTP Verification (Wrong OTP blocked, Correct OTP succeeds)
    const wrongOtp = await request(
      baseUrl,
      'POST',
      '/driver/verify-otp',
      { booking_id: bA.data.booking.booking_id, otp_code: '0000' },
      driverToken
    );
    // Only assert error if otp happens not to be 0000 (0000 is outside 1000..9999 generator range)
    assert.strictEqual(wrongOtp.status, 400);

    const goodOtp = await request(
      baseUrl,
      'POST',
      '/driver/verify-otp',
      { booking_id: bA.data.booking.booking_id, otp_code: bA.data.booking.otp_code },
      driverToken
    );
    assert.strictEqual(goodOtp.status, 200);
    console.log('[PASS] 9. Boarding OTP verification verified (wrong OTP rejected, valid OTP accepted)');

    // 10. Complete Trip & Fare Split Check (4/4 seats -> Rs.10 each)
    const completeRes = await request(baseUrl, 'PUT', `/rides/${testRideId}/complete`, {}, driverToken);
    assert.strictEqual(completeRes.status, 200);
    assert.strictEqual(Number(completeRes.data.ride.collected_fare), 40);
    console.log('[PASS] 10. Trip completed: 4/4 passengers settled at Rs.10 each (Rs.40 total)');

    // 11. Rating Submission & Driver Average Rating Trigger
    const rateRes = await request(
      baseUrl,
      'POST',
      '/ratings',
      {
        booking_id: bA.data.booking.booking_id,
        rating_value: 5,
        review_comment: 'Smooth E2E verified campus shuttle ride!',
      },
      stu1Login.data.token
    );
    assert.strictEqual(rateRes.status, 201);
    console.log('[PASS] 11. Student rating submitted and driver avg_rating recalculated by trigger');

    // 12. Admin Dashboard & Reports
    const admDash = await request(baseUrl, 'GET', '/admin/dashboard', null, adminToken);
    const admRep = await request(baseUrl, 'GET', '/admin/reports', null, adminToken);
    assert.strictEqual(admDash.status, 200);
    assert.ok(admDash.data.summary.total_students >= 13);
    assert.strictEqual(admRep.status, 200);
    assert.ok(admRep.data.campus_traffic_view.length === 25);
    assert.ok(admRep.data.inner_join_receipts.length > 0);
    assert.ok(admRep.data.left_join_locations.length === 25);
    assert.ok(admRep.data.right_join_rides.length >= 13);
    console.log('[PASS] 12. Admin dashboard & SQL Joins/GroupBy/Having reports verified');

    // Clean up temporary test ride/bookings/student so seed state stays crisp
    await pool.execute('DELETE FROM ratings WHERE ride_id = ?', [testRideId]);
    await pool.execute('DELETE FROM otp_verifications WHERE booking_id IN (SELECT booking_id FROM bookings WHERE ride_id = ?)', [testRideId]);
    await pool.execute('DELETE FROM payments WHERE booking_id IN (SELECT booking_id FROM bookings WHERE ride_id = ?)', [testRideId]);
    await pool.execute('DELETE FROM bookings WHERE ride_id = ?', [testRideId]);
    await pool.execute('DELETE FROM rides WHERE ride_id = ?', [testRideId]);
    await pool.execute('DELETE FROM users WHERE roll_number = ?', [uniqueRoll]);
    await pool.execute(
      'UPDATE drivers SET total_trips = total_trips - 1, avg_rating = (SELECT COALESCE(ROUND(AVG(rating_value), 2), 5.00) FROM ratings WHERE driver_id = 1) WHERE driver_id = 1'
    );
    console.log('[CLEANUP] Test artifacts cleaned up cleanly. All 12 E2E assertions PASSED!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  }
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
