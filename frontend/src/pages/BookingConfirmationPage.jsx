import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  KeyRound,
  MapPin,
  Clock,
  Car,
  Receipt,
  Printer,
  XCircle,
  ArrowLeft,
} from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency, getErrorMessage } from '../utils/formatters';

export default function BookingConfirmationPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const loadBooking = () => {
    setLoading(true);
    apiClient
      .get(`/bookings/${id}`)
      .then((res) => setBooking(res.data.booking))
      .catch((err) => setError(getErrorMessage(err, 'Unable to load booking receipt.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBooking();
  }, [id]);

  const handleCancel = async () => {
    setError('');
    setMsg('');
    try {
      const res = await apiClient.put(`/bookings/${id}/cancel`, {
        reason: 'Cancelled from Booking Confirmation page',
      });
      setBooking(res.data.booking);
      setMsg(res.data.message);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to cancel booking.'));
    }
  };

  if (loading) {
    return <div className="max-w-3xl mx-auto p-8 text-center text-slate-500">Loading booking confirmation...</div>;
  }

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto p-8 text-center space-y-4">
        <p className="text-rose-600 font-semibold">{error || 'Booking not found.'}</p>
        <Link to="/dashboard" className="btn-outline">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-900">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <button onClick={() => window.print()} className="btn-outline text-xs py-2 px-3.5">
          <Printer className="w-4 h-4" /> Print Receipt
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
      )}
      {msg && (
        <div className="p-4 rounded-xl bg-campusGreen-50 border border-campusGreen-200 text-campusGreen-800 text-sm font-medium">
          {msg}
        </div>
      )}

      <div className="card-surface overflow-hidden">
        <div className="bg-navy-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-campusGreen-400 text-xs font-bold uppercase tracking-wider mb-1">
              <CheckCircle2 className="w-4 h-4" />
              E-RIDESYNC Consolidated Trip Receipt
            </div>
            <h1 className="text-2xl font-extrabold">Booking #{booking.booking_id}</h1>
            <p className="text-xs text-slate-300 mt-1 font-mono">TX Ref: {booking.transaction_ref}</p>
          </div>
          <StatusBadge status={booking.booking_status} />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Boarding OTP Highlight */}
          {booking.booking_status !== 'cancelled' && (
            <div className="bg-campusGreen-50 border-2 border-campusGreen-300 rounded-2xl p-6 text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-campusGreen-700">
                <KeyRound className="w-4 h-4" />
                4-Digit Boarding OTP
              </div>
              <p className="text-5xl font-mono font-extrabold tracking-[0.35em] text-navy-900">
                {booking.otp_code}
              </p>
              <p className="text-xs text-slate-600">
                {booking.otp_verified
                  ? `Verified by driver at ${formatDateTime(booking.otp_verified_at)}`
                  : 'Share this OTP with your campus e-cart driver when boarding.'}
              </p>
            </div>
          )}

          {/* Trip Summary */}
          <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-5 border border-slate-200">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-campusGreen-600" /> Campus Route
              </span>
              <p className="text-base font-bold text-navy-900">
                {booking.pickup_location} → {booking.drop_location}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {formatDateTime(booking.departure_time)}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase text-slate-500 flex items-center gap-1">
                <Car className="w-3.5 h-3.5 text-navy-800" /> Driver &amp; Vehicle
              </span>
              <p className="text-base font-bold text-navy-900">{booking.driver_name}</p>
              <p className="text-xs text-slate-600">
                {booking.vehicle_model} • <span className="font-mono font-semibold">{booking.vehicle_number}</span>
              </p>
            </div>
          </div>

          {/* Passenger & Fare Details */}
          <div className="space-y-3 text-sm border-t border-slate-200 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Receipt className="w-4 h-4" /> Passenger &amp; Payment Summary
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="flex justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600">Student</span>
                <span className="font-semibold text-navy-900">{booking.student_name} ({booking.student_roll_number})</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600">Seats Booked</span>
                <span className="font-semibold text-navy-900">{booking.seats_booked} seat(s)</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600">Fare Amount</span>
                <span className="font-extrabold text-campusGreen-700">{formatCurrency(booking.fare_amount)}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600">Payment Status</span>
                <StatusBadge status={booking.payment_status} />
              </div>
            </div>
            <p className="text-xs text-slate-500 bg-navy-50/60 border border-navy-100 rounded-xl p-3">
              <strong>Fare Policy:</strong> {booking.fare_policy_note}
            </p>
          </div>

          {booking.booking_status === 'confirmed' && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleCancel}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 border border-rose-200 hover:bg-rose-50 transition"
              >
                <XCircle className="w-4 h-4" /> Cancel Booking &amp; Restore Seat
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
