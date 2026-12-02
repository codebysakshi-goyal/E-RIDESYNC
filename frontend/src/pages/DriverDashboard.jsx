import { useEffect, useState } from 'react';
import {
  Car,
  PlusCircle,
  Users,
  KeyRound,
  CheckCircle2,
  Star,
  AlertCircle,
  Trash2,
  XCircle,
} from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency, getErrorMessage } from '../utils/formatters';

export default function DriverDashboard() {
  const [locations, setLocations] = useState([]);
  const [driver, setDriver] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [rides, setRides] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  // OTP inputs keyed by booking_id
  const [otpInputs, setOtpInputs] = useState({});

  // Post Ride form
  const defaultDeparture = () => {
    const dt = new Date(Date.now() + 60 * 60 * 1000);
    dt.setMinutes(dt.getMinutes() - dt.getTimezoneOffset());
    return dt.toISOString().slice(0, 16);
  };

  const [rideForm, setRideForm] = useState({
    pickup_location_id: '',
    drop_location_id: '',
    departure_time: defaultDeparture(),
    total_seats: 4,
    total_trip_fare: 40,
    notes: '',
  });

  const loadDriverData = async () => {
    setLoading(true);
    setError('');
    try {
      const [locRes, drvRes] = await Promise.all([
        apiClient.get('/locations'),
        apiClient.get('/driver/dashboard'),
      ]);
      setLocations(locRes.data.locations || []);
      setDriver(drvRes.data.driver);
      setVehicles(drvRes.data.vehicles || []);
      setRides(drvRes.data.rides || []);
      setRatings(drvRes.data.ratings || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load driver portal.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDriverData();
  }, []);

  const handlePostRide = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await apiClient.post('/rides', {
        ...rideForm,
        vehicle_id: vehicles[0]?.vehicle_id,
      });
      setMsg(res.data.message);
      setRideForm((prev) => ({ ...prev, notes: '' }));
      await loadDriverData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not post new ride.'));
    }
  };

  const handleVerifyOtp = async (bookingId) => {
    setError('');
    setMsg('');
    const code = otpInputs[bookingId] || '';
    try {
      const res = await apiClient.post('/driver/verify-otp', {
        booking_id: bookingId,
        otp_code: code,
      });
      setMsg(res.data.message);
      setOtpInputs((prev) => ({ ...prev, [bookingId]: '' }));
      await loadDriverData();
    } catch (err) {
      setError(getErrorMessage(err, 'OTP verification failed.'));
    }
  };

  const handleCompleteRide = async (rideId) => {
    setError('');
    setMsg('');
    try {
      const res = await apiClient.put(`/rides/${rideId}/complete`);
      setMsg(res.data.message);
      await loadDriverData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete trip.'));
    }
  };

  const handleCancelRide = async (rideId) => {
    setError('');
    setMsg('');
    try {
      const res = await apiClient.put(`/rides/${rideId}`, { status: 'cancelled' });
      setMsg(res.data.message);
      await loadDriverData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not cancel ride.'));
    }
  };

  const handleDeleteRide = async (rideId) => {
    setError('');
    setMsg('');
    try {
      const res = await apiClient.delete(`/rides/${rideId}`);
      setMsg(res.data.message);
      await loadDriverData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete ride.'));
    }
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto p-8 text-center text-slate-500">Loading Driver Portal...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Driver Header */}
      <div className="bg-gradient-to-r from-navy-900 to-navy-800 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-campusGreen-500/20 text-campusGreen-300 text-xs font-semibold mb-2">
            <Car className="w-3.5 h-3.5" />
            TIET Verified Driver • Badge {driver?.badge_code}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{driver?.full_name}</h1>
          <p className="text-slate-300 text-sm mt-1">
            Vehicle: {vehicles[0]?.vehicle_model} (<span className="font-mono text-white">{vehicles[0]?.vehicle_number}</span>) • Capacity {vehicles[0]?.capacity} seats
          </p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white/10 rounded-2xl px-4 py-3 text-center">
            <p className="text-xs text-slate-300">Live Rating</p>
            <p className="text-2xl font-extrabold text-amber-300 flex items-center gap-1 justify-center">
              <Star className="w-5 h-5 fill-amber-300" />
              {Number(driver?.avg_rating || 5).toFixed(2)}
            </p>
          </div>
          <div className="bg-white/10 rounded-2xl px-4 py-3 text-center">
            <p className="text-xs text-slate-300">Total Trips</p>
            <p className="text-2xl font-extrabold text-campusGreen-400">{driver?.total_trips || 0}</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {msg && (
        <div className="p-4 rounded-xl bg-campusGreen-50 border border-campusGreen-200 text-campusGreen-800 text-sm font-medium">
          {msg}
        </div>
      )}

      {/* Post New Ride Form */}
      <form onSubmit={handlePostRide} className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-campusGreen-600" />
          Post New Campus Ride
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Pickup</label>
            <select
              value={rideForm.pickup_location_id}
              onChange={(e) => setRideForm((p) => ({ ...p, pickup_location_id: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Select Pickup</option>
              {locations.map((loc) => (
                <option key={loc.location_id} value={loc.location_id}>
                  {loc.location_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Destination</label>
            <select
              value={rideForm.drop_location_id}
              onChange={(e) => setRideForm((p) => ({ ...p, drop_location_id: e.target.value }))}
              className="input-field"
              required
            >
              <option value="">Select Destination</option>
              {locations.map((loc) => (
                <option key={loc.location_id} value={loc.location_id}>
                  {loc.location_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Departure Time</label>
            <input
              type="datetime-local"
              value={rideForm.departure_time}
              onChange={(e) => setRideForm((p) => ({ ...p, departure_time: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Seats (Max 4)</label>
            <input
              type="number"
              min="1"
              max={vehicles[0]?.capacity || 4}
              value={rideForm.total_seats}
              onChange={(e) => setRideForm((p) => ({ ...p, total_seats: Number(e.target.value) }))}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Total Fare (₹)</label>
            <input
              type="number"
              min="10"
              step="5"
              value={rideForm.total_trip_fare}
              onChange={(e) => setRideForm((p) => ({ ...p, total_trip_fare: Number(e.target.value) }))}
              className="input-field"
              required
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <input
            type="text"
            value={rideForm.notes}
            onChange={(e) => setRideForm((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Optional route note (e.g., Passing Hostel Q Gate at 8:50 AM)"
            className="input-field flex-1"
          />
          <button type="submit" className="btn-accent w-full sm:w-auto px-6">
            Publish Campus Ride
          </button>
        </div>
      </form>

      {/* Manage Rides & Passenger OTP Verification */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-navy-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-navy-800" />
          Manage Posted Rides &amp; Verify Boarding OTPs ({rides.length})
        </h2>

        <div className="space-y-5">
          {rides.map((ride) => (
            <div key={ride.ride_id} className="card-surface p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-slate-500">RIDE #{ride.ride_id}</span>
                    <StatusBadge status={ride.ride_status} />
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-navy-50 text-navy-800">
                      {ride.occupied_seats}/{ride.total_seats} seats filled
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-navy-900">
                    {ride.pickup_location} → {ride.drop_location}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatDateTime(ride.departure_time)} • Trip Fare: {formatCurrency(ride.total_trip_fare)} • Collected: {formatCurrency(ride.collected_fare)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {['scheduled', 'in_progress'].includes(ride.ride_status) && (
                    <>
                      <button
                        onClick={() => handleCompleteRide(ride.ride_id)}
                        className="btn-accent text-xs py-2 px-4"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Complete Trip
                      </button>
                      <button
                        onClick={() => handleCancelRide(ride.ride_id)}
                        className="btn-outline text-xs py-2 px-3 text-rose-600 border-rose-200 hover:bg-rose-50"
                      >
                        <XCircle className="w-4 h-4" /> Cancel
                      </button>
                    </>
                  )}
                  {ride.passengers.length === 0 && (
                    <button
                      onClick={() => handleDeleteRide(ride.ride_id)}
                      className="btn-outline text-xs py-2 px-3 text-slate-600"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  )}
                </div>
              </div>

              {/* Passenger List */}
              {ride.passengers.length === 0 ? (
                <p className="text-xs text-slate-500">No students have booked seats on this ride yet.</p>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Booked Passengers ({ride.passengers.length})
                  </p>
                  <div className="grid md:grid-cols-2 gap-3">
                    {ride.passengers.map((p) => (
                      <div
                        key={p.booking_id}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-navy-900">{p.student_name}</span>
                            <StatusBadge status={p.booking_status} />
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Roll: <span className="font-mono">{p.student_roll_number}</span> • {p.seats_booked} seat(s) • {formatCurrency(p.fare_amount)}
                          </p>
                        </div>

                        {p.booking_status === 'confirmed' && !p.otp_verified ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              maxLength={4}
                              placeholder="4-digit OTP"
                              value={otpInputs[p.booking_id] || ''}
                              onChange={(e) =>
                                setOtpInputs((prev) => ({ ...prev, [p.booking_id]: e.target.value }))
                              }
                              className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono text-center focus:outline-none focus:ring-2 focus:ring-campusGreen-500"
                            />
                            <button
                              onClick={() => handleVerifyOtp(p.booking_id)}
                              className="btn-primary text-xs py-1.5 px-3"
                            >
                              <KeyRound className="w-3.5 h-3.5" /> Verify
                            </button>
                          </div>
                        ) : p.otp_verified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-campusGreen-700">
                            <CheckCircle2 className="w-4 h-4" /> OTP Verified
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Ratings Received */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-navy-900 flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-500" />
          Student Ratings &amp; Feedback ({ratings.length})
        </h2>
        {ratings.length === 0 ? (
          <div className="card-surface p-6 text-sm text-slate-500">No ratings received yet.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ratings.map((r) => (
              <div key={r.rating_id} className="card-surface p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-navy-900 text-sm">{r.student_name}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg">
                    ★ {r.rating_value}/5
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {r.pickup_location} → {r.drop_location}
                </p>
                {r.review_comment && <p className="text-sm text-slate-700">“{r.review_comment}”</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
