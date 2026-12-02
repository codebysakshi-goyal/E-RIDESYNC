import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Clock,
  Users,
  Ticket,
  Star,
  ArrowRight,
  XCircle,
  KeyRound,
  History,
  UserCheck,
  AlertCircle,
} from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency, getErrorMessage } from '../utils/formatters';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [locations, setLocations] = useState([]);
  const [rides, setRides] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [pickupId, setPickupId] = useState('');
  const [dropId, setDropId] = useState('');

  // Rating modal state
  const [ratingTarget, setRatingTarget] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [locRes, ridesRes, bookRes] = await Promise.all([
        apiClient.get('/locations'),
        apiClient.get('/rides'),
        apiClient.get('/bookings/my'),
      ]);
      setLocations(locRes.data.locations || []);
      setRides(ridesRes.data.rides || []);
      setBookings(bookRes.data.bookings || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (pickupId) params.set('pickup_id', pickupId);
    if (dropId) params.set('drop_id', dropId);
    navigate(`/search?${params.toString()}`);
  };

  const handleCancelBooking = async (bookingId) => {
    setActionMsg('');
    setError('');
    try {
      const res = await apiClient.put(`/bookings/${bookingId}/cancel`, {
        reason: 'Cancelled from Student Dashboard',
      });
      setActionMsg(res.data.message);
      await loadDashboardData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not cancel booking.'));
    }
  };

  const handleRateSubmit = async (e) => {
    e.preventDefault();
    if (!ratingTarget) return;
    setSubmittingRating(true);
    setError('');
    try {
      const res = await apiClient.post('/ratings', {
        booking_id: ratingTarget.booking_id,
        rating_value: ratingValue,
        review_comment: reviewComment,
      });
      setActionMsg(res.data.message);
      setRatingTarget(null);
      setReviewComment('');
      setRatingValue(5);
      await loadDashboardData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not submit rating.'));
    } finally {
      setSubmittingRating(false);
    }
  };

  const activeBookings = bookings.filter((b) => ['confirmed', 'boarded'].includes(b.booking_status));
  const pastBookings = bookings.filter((b) => ['completed', 'cancelled'].includes(b.booking_status));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy-900 to-navy-800 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-lg">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-campusGreen-500/20 text-campusGreen-300 text-xs font-semibold mb-2">
            <UserCheck className="w-3.5 h-3.5" />
            Student Portal • {user?.department || 'TIET'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Welcome back, {user?.full_name}
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Roll Number: <span className="font-mono font-semibold text-white">{user?.roll_number}</span> • Share campus e-rides for ₹10/seat
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/search" className="btn-accent">
            <Search className="w-4 h-4" />
            Search Rides
          </Link>
          <Link to="/profile" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition">
            View Profile
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {actionMsg && (
        <div className="p-4 rounded-xl bg-campusGreen-50 border border-campusGreen-200 text-campusGreen-800 text-sm font-medium">
          {actionMsg}
        </div>
      )}

      {/* Quick Search Card */}
      <form onSubmit={handleQuickSearch} className="card-surface p-6">
        <h2 className="text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-campusGreen-600" />
          Quick Campus Ride Search
        </h2>
        <div className="grid sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Pickup Location
            </label>
            <select
              value={pickupId}
              onChange={(e) => setPickupId(e.target.value)}
              className="input-field"
            >
              <option value="">All Campus Pickups</option>
              {locations.map((loc) => (
                <option key={loc.location_id} value={loc.location_id}>
                  {loc.location_name} ({loc.zone_type})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Destination
            </label>
            <select
              value={dropId}
              onChange={(e) => setDropId(e.target.value)}
              className="input-field"
            >
              <option value="">All Campus Destinations</option>
              {locations.map((loc) => (
                <option key={loc.location_id} value={loc.location_id}>
                  {loc.location_name} ({loc.zone_type})
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary py-2.5">
            Find Available Rides
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Active Bookings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-navy-900 flex items-center gap-2">
            <Ticket className="w-5 h-5 text-campusGreen-600" />
            My Active Bookings ({activeBookings.length})
          </h2>
        </div>

        {loading ? (
          <div className="card-surface p-8 text-center text-slate-500">Loading your bookings...</div>
        ) : activeBookings.length === 0 ? (
          <div className="card-surface p-8 text-center text-slate-500">
            No active bookings right now. Search available campus rides below to reserve a seat!
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {activeBookings.map((b) => (
              <div key={b.booking_id} className="card-surface p-5 flex flex-col justify-between gap-4 border-l-4 border-l-campusGreen-500">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-slate-500">#{b.booking_id}</span>
                      <StatusBadge status={b.booking_status} />
                    </div>
                    <h3 className="text-lg font-bold text-navy-900">
                      {b.pickup_location} → {b.drop_location}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {formatDateTime(b.departure_time)}
                    </p>
                  </div>
                  <div className="text-right bg-campusGreen-50 border border-campusGreen-200 rounded-xl px-3.5 py-2">
                    <p className="text-[10px] font-bold uppercase text-campusGreen-700 flex items-center gap-1 justify-end">
                      <KeyRound className="w-3 h-3" /> Boarding OTP
                    </p>
                    <p className="text-2xl font-mono font-extrabold text-navy-900 tracking-widest">
                      {b.otp_code}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 rounded-xl p-3">
                  <div>
                    <span className="text-slate-500 block">Driver</span>
                    <span className="font-semibold text-navy-900">{b.driver_name}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Seats</span>
                    <span className="font-semibold text-navy-900">{b.seats_booked} seat(s)</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Pooled Fare</span>
                    <span className="font-bold text-campusGreen-700">{formatCurrency(b.fare_amount)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Link to={`/bookings/${b.booking_id}`} className="btn-outline text-xs py-2 px-3.5">
                    View Receipt &amp; OTP
                  </Link>
                  {b.booking_status === 'confirmed' && (
                    <button
                      onClick={() => handleCancelBooking(b.booking_id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Available Rides */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-navy-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-navy-800" />
            Upcoming Available Campus Rides ({rides.length})
          </h2>
          <Link to="/search" className="text-sm font-semibold text-campusGreen-600 hover:text-campusGreen-700">
            Advanced Search →
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rides.slice(0, 6).map((ride) => (
            <div key={ride.ride_id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <StatusBadge status={ride.status} />
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-navy-50 text-navy-800">
                    {ride.available_seats} / {ride.total_seats} seats open
                  </span>
                </div>
                <h3 className="text-base font-bold text-navy-900">
                  {ride.pickup_location} → {ride.drop_location}
                </h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {formatDateTime(ride.departure_time)}
                </p>
                <p className="text-xs text-slate-600 mt-2">
                  Driver: <span className="font-semibold">{ride.driver_name}</span> (★ {Number(ride.driver_rating).toFixed(1)}) • {ride.vehicle_number}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-lg font-extrabold text-campusGreen-700">
                    {formatCurrency(ride.pooled_fare_per_seat)}
                  </span>
                  <span className="text-[11px] text-slate-500 block">per seat (4-pool)</span>
                </div>
                <Link to={`/rides/${ride.ride_id}`} className="btn-primary text-xs py-2 px-4">
                  View &amp; Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Booking History */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-navy-900 flex items-center gap-2">
          <History className="w-5 h-5 text-navy-800" />
          Booking History ({pastBookings.length})
        </h2>

        {pastBookings.length === 0 ? (
          <div className="card-surface p-6 text-sm text-slate-500">
            No completed or cancelled trips yet.
          </div>
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Driver</th>
                  <th className="px-4 py-3">Fare</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action / Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pastBookings.map((b) => (
                  <tr key={b.booking_id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold">#{b.booking_id}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900">
                        {b.pickup_location} → {b.drop_location}
                      </p>
                      <p className="text-xs text-slate-500">{formatDateTime(b.departure_time)}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{b.driver_name}</td>
                    <td className="px-4 py-3 font-semibold text-navy-900">{formatCurrency(b.fare_amount)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.booking_status} />
                    </td>
                    <td className="px-4 py-3">
                      {b.booking_status === 'completed' ? (
                        b.rating_value ? (
                          <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-xs">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            Rated {b.rating_value}/5
                          </span>
                        ) : (
                          <button
                            onClick={() => setRatingTarget(b)}
                            className="btn-accent text-xs py-1.5 px-3"
                          >
                            Rate Driver
                          </button>
                        )
                      ) : (
                        <Link to={`/bookings/${b.booking_id}`} className="text-xs font-semibold text-navy-700 hover:underline">
                          Details
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Rating Modal */}
      {ratingTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleRateSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-navy-900">
              Rate Your Trip with {ratingTarget.driver_name}
            </h3>
            <p className="text-xs text-slate-500">
              {ratingTarget.pickup_location} → {ratingTarget.drop_location} (Booking #{ratingTarget.booking_id})
            </p>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-2">Select Rating (1–5 Stars)</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingValue(star)}
                    className={`p-2.5 rounded-xl border transition ${
                      ratingValue >= star
                        ? 'bg-amber-50 border-amber-300 text-amber-500'
                        : 'border-slate-200 text-slate-300'
                    }`}
                  >
                    <Star className={`w-5 h-5 ${ratingValue >= star ? 'fill-amber-400' : ''}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">Review Comment</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share punctuality, comfort, or fare feedback..."
                className="input-field"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="btn-outline text-sm"
              >
                Cancel
              </button>
              <button type="submit" disabled={submittingRating} className="btn-accent text-sm">
                {submittingRating ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
