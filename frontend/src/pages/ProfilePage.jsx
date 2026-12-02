import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Save, Star, History, AlertCircle } from 'lucide-react';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency, getErrorMessage } from '../utils/formatters';

export default function ProfilePage() {
  const { refreshUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({});
  const [history, setHistory] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', department: '' });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    apiClient
      .get('/students/profile')
      .then((res) => {
        const p = res.data.profile;
        setProfile(p);
        setStats(res.data.stats || {});
        setHistory(res.data.booking_history || []);
        setRatings(res.data.ratings_given || []);
        setForm({
          full_name: p.full_name || '',
          email: p.email || '',
          phone: p.phone || '',
          department: p.department || '',
        });
      })
      .catch((err) => setError(getErrorMessage(err, 'Could not load profile.')))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMsg('');
    try {
      const res = await apiClient.put('/students/profile', form);
      setProfile(res.data.profile);
      refreshUser(res.data.profile);
      setMsg(res.data.message);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto p-8 text-center text-slate-500">Loading profile...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-navy-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-campusGreen-500/20 border border-campusGreen-400/40 flex items-center justify-center text-campusGreen-300">
            <User className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{profile?.full_name}</h1>
            <p className="text-sm text-slate-300">
              Roll Number: <span className="font-mono font-bold text-white">{profile?.roll_number}</span> • Role:{' '}
              <span className="uppercase font-semibold text-campusGreen-400">{profile?.role}</span>
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white/10 rounded-xl px-3 py-2">
            <p className="text-xs text-slate-300">Bookings</p>
            <p className="text-lg font-extrabold">{stats.total_bookings || 0}</p>
          </div>
          <div className="bg-white/10 rounded-xl px-3 py-2">
            <p className="text-xs text-slate-300">Completed</p>
            <p className="text-lg font-extrabold text-campusGreen-400">{stats.completed_bookings || 0}</p>
          </div>
          <div className="bg-white/10 rounded-xl px-3 py-2">
            <p className="text-xs text-slate-300">Spent</p>
            <p className="text-lg font-extrabold">{formatCurrency(stats.total_spent)}</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
      {msg && (
        <div className="p-4 rounded-xl bg-campusGreen-50 border border-campusGreen-200 text-campusGreen-800 text-sm font-medium">
          {msg}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Editable Profile Form */}
        <form onSubmit={handleSave} className="lg:col-span-5 card-surface p-6 space-y-4 h-fit">
          <h2 className="text-lg font-extrabold text-navy-900">Account Information</h2>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Roll Number (Immutable)</label>
            <input type="text" value={profile?.roll_number || ''} disabled className="input-field bg-slate-100 text-slate-500" />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Full Name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Department</label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Update Profile'}
          </button>
        </form>

        {/* History & Ratings */}
        <div className="lg:col-span-7 space-y-6">
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
              <History className="w-5 h-5 text-campusGreen-600" />
              Booking History ({history.length})
            </h2>
            {history.length === 0 ? (
              <p className="text-sm text-slate-500">No bookings recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {history.map((b) => (
                  <div key={b.booking_id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-500">#{b.booking_id}</span>
                        <StatusBadge status={b.booking_status} />
                      </div>
                      <p className="font-semibold text-sm text-navy-900 mt-0.5">
                        {b.pickup_location} → {b.drop_location}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDateTime(b.departure_time)} • {formatCurrency(b.fare_amount)}
                      </p>
                    </div>
                    <Link to={`/bookings/${b.booking_id}`} className="btn-outline text-xs py-1.5 px-3">
                      Receipt
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500" />
              Ratings Given ({ratings.length})
            </h2>
            {ratings.length === 0 ? (
              <p className="text-sm text-slate-500">You have not rated any completed rides yet.</p>
            ) : (
              <div className="space-y-2.5">
                {ratings.map((r) => (
                  <div key={r.rating_id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-navy-900">
                        Driver: {r.driver_name} ({r.pickup_location} → {r.drop_location})
                      </span>
                      <span className="text-xs font-bold text-amber-600">★ {r.rating_value}/5</span>
                    </div>
                    {r.review_comment && <p className="text-xs text-slate-600 mt-1">“{r.review_comment}”</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
