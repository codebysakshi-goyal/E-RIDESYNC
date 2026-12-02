import { useEffect, useState } from 'react';
import {
  Users,
  Car,
  Route,
  Ticket,
  CheckCircle2,
  XCircle,
  BarChart3,
  Database,
  IndianRupee,
  AlertCircle,
} from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency, getErrorMessage } from '../utils/formatters';

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [reports, setReports] = useState(null);
  const [activeTab, setActiveTab] = useState('traffic');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([apiClient.get('/admin/dashboard'), apiClient.get('/admin/reports')])
      .then(([dashRes, repRes]) => {
        setDashboard(dashRes.data);
        setReports(repRes.data);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load admin analytics.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="max-w-7xl mx-auto p-8 text-center text-slate-500">Loading Admin Analytics from MySQL...</div>;
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto p-8">
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  const s = dashboard?.summary || {};
  const popularPickups = dashboard?.popular_pickups || [];
  const maxRideCount = Math.max(...popularPickups.map((p) => Number(p.ride_count || 0)), 1);

  const kpis = [
    { label: 'Total Students', val: s.total_students ?? 0, icon: Users, color: 'text-navy-800 bg-navy-50' },
    { label: 'Total Drivers', val: s.total_drivers ?? 0, icon: Car, color: 'text-campusGreen-700 bg-campusGreen-50' },
    { label: 'Total Rides', val: s.total_rides ?? 0, icon: Route, color: 'text-navy-800 bg-navy-50' },
    { label: 'Total Bookings', val: s.total_bookings ?? 0, icon: Ticket, color: 'text-campusGreen-700 bg-campusGreen-50' },
    { label: 'Active Rides', val: s.active_rides ?? 0, icon: BarChart3, color: 'text-sky-700 bg-sky-50' },
    { label: 'Completed Rides', val: s.completed_rides ?? 0, icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Cancelled Bookings', val: s.cancelled_bookings ?? 0, icon: XCircle, color: 'text-rose-700 bg-rose-50' },
    { label: 'Total Revenue', val: formatCurrency(s.total_revenue), icon: IndianRupee, color: 'text-campusGreen-700 bg-campusGreen-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-navy-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-campusGreen-400">
            Campus Transport Operations &amp; DBMS Analytics
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Admin Control Center</h1>
          <p className="text-slate-300 text-sm mt-1">
            Live aggregates via <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs">sp_generate_admin_report()</code>, SQL Views, Multi-Table Joins &amp; GROUP BY / HAVING queries.
          </p>
        </div>
        <div className="bg-white/10 rounded-2xl px-5 py-3 text-right">
          <p className="text-xs text-slate-300">Overall Fleet Rating</p>
          <p className="text-2xl font-extrabold text-amber-300">★ {Number(s.overall_avg_rating || 0).toFixed(2)} / 5.00</p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card-surface p-5 flex items-center gap-4">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                <p className="text-2xl font-extrabold text-navy-900">{item.val}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Campus Traffic Statistics Bar Visualization */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-campusGreen-600" />
              Popular Campus Pickup Locations (GROUP BY + HAVING)
            </h2>
            <p className="text-xs text-slate-500">
              Aggregated using COUNT(), SUM(), MIN(), MAX(), AVG(), GROUP BY, and HAVING COUNT(DISTINCT ride_id) &gt;= 1
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {popularPickups.map((loc) => {
            const pct = Math.round((Number(loc.ride_count) / maxRideCount) * 100);
            return (
              <div key={loc.location_id} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-navy-900">
                    {loc.location_name}{' '}
                    <span className="text-slate-400 font-normal uppercase">({loc.zone_type})</span>
                  </span>
                  <span className="text-slate-600">
                    {loc.ride_count} rides • {loc.seats_filled} seats filled • {formatCurrency(loc.revenue)}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-navy-800 to-campusGreen-500 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DBMS Live Query Demonstration Tabs */}
      <section className="card-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-navy-800" />
            <h2 className="text-lg font-extrabold text-navy-900">
              Live DBMS SQL Views, Joins &amp; Aggregate Reports
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'traffic', label: 'View: Campus Traffic' },
              { id: 'inner', label: 'INNER JOIN Receipts' },
              { id: 'left', label: 'LEFT JOIN Locations' },
              { id: 'right', label: 'RIGHT JOIN Rides' },
              { id: 'drivers', label: 'GROUP BY + HAVING Drivers' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'traffic' && (
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Campus Location</th>
                  <th className="px-3 py-2.5">Zone</th>
                  <th className="px-3 py-2.5">Rides Originated</th>
                  <th className="px-3 py-2.5">Completed</th>
                  <th className="px-3 py-2.5">Active</th>
                  <th className="px-3 py-2.5">Passengers Served</th>
                  <th className="px-3 py-2.5">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reports?.campus_traffic_view || []).map((row) => (
                  <tr key={row.pickup_location_id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-semibold text-navy-900">{row.pickup_location}</td>
                    <td className="px-3 py-2.5 uppercase text-slate-500">{row.pickup_zone}</td>
                    <td className="px-3 py-2.5 font-bold">{row.total_rides_originated}</td>
                    <td className="px-3 py-2.5">{row.completed_rides}</td>
                    <td className="px-3 py-2.5">{row.active_rides}</td>
                    <td className="px-3 py-2.5">{row.total_passengers_served}</td>
                    <td className="px-3 py-2.5 font-semibold text-campusGreen-700">{formatCurrency(row.total_revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'inner' && (
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Booking</th>
                  <th className="px-3 py-2.5">Student</th>
                  <th className="px-3 py-2.5">Route</th>
                  <th className="px-3 py-2.5">Driver / EV</th>
                  <th className="px-3 py-2.5">Fare</th>
                  <th className="px-3 py-2.5">Payment</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reports?.inner_join_receipts || []).map((r) => (
                  <tr key={r.booking_id}>
                    <td className="px-3 py-2.5 font-mono font-bold">#{r.booking_id}</td>
                    <td className="px-3 py-2.5">{r.student_name} ({r.roll_number})</td>
                    <td className="px-3 py-2.5 font-semibold text-navy-900">{r.pickup_location} → {r.drop_location}</td>
                    <td className="px-3 py-2.5">{r.driver_name} ({r.vehicle_number})</td>
                    <td className="px-3 py-2.5 font-semibold">{formatCurrency(r.fare_amount)}</td>
                    <td className="px-3 py-2.5 uppercase">{r.payment_method} ({r.payment_status})</td>
                    <td className="px-3 py-2.5"><StatusBadge status={r.booking_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'left' && (
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2.5">ID</th>
                  <th className="px-3 py-2.5">Campus Location</th>
                  <th className="px-3 py-2.5">Zone</th>
                  <th className="px-3 py-2.5">Outgoing Rides (LEFT JOIN)</th>
                  <th className="px-3 py-2.5">Seats Booked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reports?.left_join_locations || []).map((l) => (
                  <tr key={l.location_id}>
                    <td className="px-3 py-2.5 font-mono">{l.location_id}</td>
                    <td className="px-3 py-2.5 font-semibold text-navy-900">{l.location_name}</td>
                    <td className="px-3 py-2.5 uppercase text-slate-500">{l.zone_type}</td>
                    <td className="px-3 py-2.5 font-bold">{l.outgoing_rides}</td>
                    <td className="px-3 py-2.5">{l.seats_booked_from_here}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'right' && (
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Ride ID</th>
                  <th className="px-3 py-2.5">Route</th>
                  <th className="px-3 py-2.5">Ride Status</th>
                  <th className="px-3 py-2.5">Avail / Total Seats</th>
                  <th className="px-3 py-2.5">Booking Records</th>
                  <th className="px-3 py-2.5">Active Fare Sum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reports?.right_join_rides || []).map((r) => (
                  <tr key={r.ride_id}>
                    <td className="px-3 py-2.5 font-mono font-bold">#{r.ride_id}</td>
                    <td className="px-3 py-2.5 font-semibold text-navy-900">{r.pickup_location} → {r.drop_location}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={r.ride_status} /></td>
                    <td className="px-3 py-2.5">{r.available_seats} / {r.total_seats}</td>
                    <td className="px-3 py-2.5 font-bold">{r.booking_records}</td>
                    <td className="px-3 py-2.5 font-semibold text-campusGreen-700">{formatCurrency(r.active_fare_sum)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'drivers' && (
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Driver</th>
                  <th className="px-3 py-2.5">Badge</th>
                  <th className="px-3 py-2.5">Rides Posted</th>
                  <th className="px-3 py-2.5">Bookings Handled</th>
                  <th className="px-3 py-2.5">Min/Max Rating</th>
                  <th className="px-3 py-2.5">Avg Rating</th>
                  <th className="px-3 py-2.5">Gross Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reports?.driver_aggregate_stats || []).map((d) => (
                  <tr key={d.driver_id}>
                    <td className="px-3 py-2.5 font-semibold text-navy-900">{d.driver_name}</td>
                    <td className="px-3 py-2.5 font-mono">{d.badge_code}</td>
                    <td className="px-3 py-2.5 font-bold">{d.rides_posted}</td>
                    <td className="px-3 py-2.5">{d.total_bookings_handled}</td>
                    <td className="px-3 py-2.5">{d.min_rating > 0 ? `${d.min_rating} / ${d.max_rating}` : 'N/A'}</td>
                    <td className="px-3 py-2.5 font-bold text-amber-600">★ {Number(d.avg_rating).toFixed(2)}</td>
                    <td className="px-3 py-2.5 font-semibold text-campusGreen-700">{formatCurrency(d.gross_revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Recent Rides Overview */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-navy-900">Recent Campus Rides</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="px-3 py-2.5">Ride</th>
                <th className="px-3 py-2.5">Driver / Vehicle</th>
                <th className="px-3 py-2.5">Route</th>
                <th className="px-3 py-2.5">Departure</th>
                <th className="px-3 py-2.5">Occupied</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(dashboard?.recent_rides || []).map((r) => (
                <tr key={r.ride_id}>
                  <td className="px-3 py-2.5 font-mono font-bold">#{r.ride_id}</td>
                  <td className="px-3 py-2.5">{r.driver_name} ({r.vehicle_number})</td>
                  <td className="px-3 py-2.5 font-semibold text-navy-900">{r.pickup_location} → {r.drop_location}</td>
                  <td className="px-3 py-2.5">{formatDateTime(r.departure_time)}</td>
                  <td className="px-3 py-2.5">{r.occupied_seats} / {r.total_seats}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={r.ride_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
