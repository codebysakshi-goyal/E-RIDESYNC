import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Users,
  Shield,
  Car,
  Star,
  IndianRupee,
  AlertCircle,
  Info,
  ArrowLeft,
} from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency, getErrorMessage } from '../utils/formatters';

export default function RideDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [ride, setRide] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [seatsBooked, setSeatsBooked] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('campus_wallet');
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiClient
      .get(`/rides/${id}`)
      .then((res) => {
        setRide(res.data.ride);
        setReviews(res.data.driver_reviews || []);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load ride details.')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBookNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setBookingLoading(true);
    setError('');
    try {
      const res = await apiClient.post('/bookings', {
        ride_id: Number(id),
        seats_booked: Number(seatsBooked),
        payment_method: paymentMethod,
      });
      navigate(`/bookings/${res.data.booking.booking_id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Booking failed. Please try again.'));
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto p-8 text-center text-slate-500">Loading ride details...</div>;
  }

  if (!ride) {
    return (
      <div className="max-w-3xl mx-auto p-8 text-center space-y-4">
        <p className="text-lg font-bold text-rose-600">{error || 'Ride not found.'}</p>
        <Link to="/search" className="btn-outline">Back to Search</Link>
      </div>
    );
  }

  const occupiedSeats = ride.total_seats - ride.available_seats;
  const fullPoolFarePerSeat = Number(ride.total_trip_fare) / Number(ride.total_seats);
  const projectedOccupiedAfterBooking = occupiedSeats + Number(seatsBooked);
  const currentSplitPerSeat = Number(ride.total_trip_fare) / Math.max(projectedOccupiedAfterBooking, 1);
  const canBook = ride.status === 'scheduled' && ride.available_seats > 0 && (!user || user.role === 'student');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link to="/search" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900">
        <ArrowLeft className="w-4 h-4" /> Back to Search Rides
      </Link>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Route, Driver & Vehicle Info */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-surface p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-500">RIDE #{ride.ride_id}</span>
              <StatusBadge status={ride.status} />
            </div>

            <div className="bg-navy-900 text-white rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-campusGreen-400 shrink-0" />
                <div>
                  <p className="text-xs text-slate-300">Pickup → Drop</p>
                  <h1 className="text-xl sm:text-2xl font-extrabold">
                    {ride.pickup_location} → {ride.drop_location}
                  </h1>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-200 pt-1">
                <Clock className="w-4 h-4 text-campusGreen-400" />
                <span>Departure: {formatDateTime(ride.departure_time)}</span>
              </div>
              {ride.notes && <p className="text-xs text-slate-300 italic">“{ride.notes}”</p>}
            </div>

            {/* Visual Seat Occupancy */}
            <div>
              <p className="text-xs font-bold uppercase text-slate-500 mb-2">
                Live Seat Availability ({ride.available_seats} of {ride.total_seats} open)
              </p>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: ride.total_seats }).map((_, idx) => {
                  const isOccupied = idx < occupiedSeats;
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl text-center border text-xs font-semibold ${
                        isOccupied
                          ? 'bg-slate-100 border-slate-200 text-slate-500'
                          : 'bg-campusGreen-50 border-campusGreen-300 text-campusGreen-700'
                      }`}
                    >
                      Seat {idx + 1}
                      <span className="block text-[10px] mt-0.5">
                        {isOccupied ? 'Booked' : 'Open'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Driver & Vehicle Details */}
          <div className="card-surface p-6 grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-campusGreen-600" /> Driver Information
              </h2>
              <p className="text-lg font-bold text-navy-900">{ride.driver_name}</p>
              <p className="text-xs text-slate-600">Badge: <span className="font-mono font-semibold">{ride.driver_badge}</span></p>
              <p className="text-xs text-slate-600">Experience: {ride.experience_years} yrs • {ride.driver_total_trips} trips</p>
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                {Number(ride.driver_rating).toFixed(2)} / 5.00 Rating
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Car className="w-4 h-4 text-navy-800" /> Vehicle Information
              </h2>
              <p className="text-lg font-bold text-navy-900">{ride.vehicle_model}</p>
              <p className="text-xs text-slate-600">Plate: <span className="font-mono font-semibold">{ride.vehicle_number}</span></p>
              <p className="text-xs text-slate-600 capitalize">Type: {ride.vehicle_type} • Capacity: {ride.vehicle_capacity} seats</p>
              <p className="text-xs font-semibold text-campusGreen-700 capitalize">Battery: {ride.battery_status}</p>
            </div>
          </div>

          {/* Recent Driver Reviews */}
          {reviews.length > 0 && (
            <div className="card-surface p-6 space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Recent Student Feedback for {ride.driver_name}
              </h3>
              <div className="space-y-2.5">
                {reviews.map((rev) => (
                  <div key={rev.rating_id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-navy-900">{rev.student_name}</span>
                      <span className="text-xs font-bold text-amber-600">★ {rev.rating_value}/5</span>
                    </div>
                    {rev.review_comment && <p className="text-xs text-slate-600 mt-1">{rev.review_comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Fare Policy & Booking Box */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card-surface p-6 space-y-5 sticky top-24">
            <h2 className="text-xl font-extrabold text-navy-900 flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-campusGreen-600" />
              Fare Breakdown &amp; Booking
            </h2>

            <div className="space-y-2.5 text-sm bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-600">Total Trip Fare</span>
                <span className="font-bold text-navy-900">{formatCurrency(ride.total_trip_fare)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Pooled Share (4/4 passengers)</span>
                <span className="font-extrabold text-campusGreen-700">{formatCurrency(fullPoolFarePerSeat)} / seat</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="text-slate-700 font-medium">Amount Charged Now ({seatsBooked} seat)</span>
                <span className="text-lg font-extrabold text-navy-900">
                  {formatCurrency(fullPoolFarePerSeat * seatsBooked)}
                </span>
              </div>
            </div>

            {/* Transparent Partial-Fill Policy */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
              <p className="font-bold flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-700 shrink-0" />
                Transparent Fare-Sharing Policy
              </p>
              <p className="leading-relaxed">
                A full 4-passenger pool splits the <strong>{formatCurrency(ride.total_trip_fare)}</strong> trip fare equally into <strong>{formatCurrency(fullPoolFarePerSeat)} per passenger</strong>.
                If the ride departs partially filled ({projectedOccupiedAfterBooking}/{ride.total_seats} seats booked), the total fare splits equally at trip completion ({formatCurrency(currentSplitPerSeat)}/seat at {projectedOccupiedAfterBooking} occupied seats).
              </p>
            </div>

            {canBook ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                    Seats to Book
                  </label>
                  <select
                    value={seatsBooked}
                    onChange={(e) => setSeatsBooked(Number(e.target.value))}
                    className="input-field"
                  >
                    {Array.from({ length: ride.available_seats }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} Seat{n > 1 ? 's' : ''} ({formatCurrency(fullPoolFarePerSeat * n)} pooled estimate)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="input-field"
                  >
                    <option value="campus_wallet">TIET Campus Wallet</option>
                    <option value="upi">UPI Instant Pay</option>
                    <option value="cash">Cash to Driver</option>
                  </select>
                </div>

                <button
                  onClick={handleBookNow}
                  disabled={bookingLoading}
                  className="btn-accent w-full py-3.5 text-base"
                >
                  {bookingLoading ? 'Locking Seat (ACID Transaction)...' : user ? 'Book Now & Generate OTP' : 'Login to Book Seat'}
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-100 text-slate-600 text-sm text-center font-medium">
                {ride.available_seats <= 0
                  ? 'All seats on this ride are currently booked.'
                  : user && user.role !== 'student'
                  ? 'Switch to a Student account to book passenger seats.'
                  : 'This ride is no longer open for booking.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
