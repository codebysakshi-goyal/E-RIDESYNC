import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Clock, Users, RotateCcw, Star, BatteryCharging } from 'lucide-react';
import apiClient from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime, formatCurrency, getErrorMessage } from '../utils/formatters';

export default function SearchRidePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [locations, setLocations] = useState([]);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    pickup_id: searchParams.get('pickup_id') || '',
    drop_id: searchParams.get('drop_id') || '',
    date: searchParams.get('date') || '',
    min_seats: searchParams.get('min_seats') || '1',
  });

  const fetchRides = async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (activeFilters.pickup_id) params.pickup_id = activeFilters.pickup_id;
      if (activeFilters.drop_id) params.drop_id = activeFilters.drop_id;
      if (activeFilters.date) params.date = activeFilters.date;
      if (activeFilters.min_seats) params.min_seats = activeFilters.min_seats;

      const res = await apiClient.get('/rides', { params });
      setRides(res.data.rides || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to search rides.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiClient
      .get('/locations')
      .then((res) => setLocations(res.data.locations || []))
      .catch(() => {});
    fetchRides(filters);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextParams = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) nextParams.set(k, v);
    });
    setSearchParams(nextParams);
    fetchRides(filters);
  };

  const handleReset = () => {
    const clean = { pickup_id: '', drop_id: '', date: '', min_seats: '1' };
    setFilters(clean);
    setSearchParams({});
    fetchRides(clean);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-campusGreen-600">
          TIET Campus Pooling Finder
        </span>
        <h1 className="text-3xl font-extrabold text-navy-900 mt-1">Search Available E-Rides</h1>
        <p className="text-slate-600 text-sm mt-1">
          Select pickup &amp; destination from 25 predefined Thapar University stops. Powered by MySQL stored procedure <code className="px-1.5 py-0.5 rounded bg-slate-100 text-xs">sp_get_ride_availability</code>.
        </p>
      </div>

      {/* Filter Bar */}
      <form onSubmit={handleSubmit} className="card-surface p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
            Pickup Location
          </label>
          <select
            value={filters.pickup_id}
            onChange={(e) => setFilters((p) => ({ ...p, pickup_id: e.target.value }))}
            className="input-field"
          >
            <option value="">Any Pickup Stop</option>
            {locations.map((loc) => (
              <option key={loc.location_id} value={loc.location_id}>
                {loc.location_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
            Destination
          </label>
          <select
            value={filters.drop_id}
            onChange={(e) => setFilters((p) => ({ ...p, drop_id: e.target.value }))}
            className="input-field"
          >
            <option value="">Any Destination</option>
            {locations.map((loc) => (
              <option key={loc.location_id} value={loc.location_id}>
                {loc.location_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Date</label>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => setFilters((p) => ({ ...p, date: e.target.value }))}
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
            Available Seats
          </label>
          <select
            value={filters.min_seats}
            onChange={(e) => setFilters((p) => ({ ...p, min_seats: e.target.value }))}
            className="input-field"
          >
            <option value="1">At least 1 seat</option>
            <option value="2">At least 2 seats</option>
            <option value="3">At least 3 seats</option>
            <option value="4">Full vehicle (4 seats)</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button type="submit" className="btn-accent flex-1 py-2.5">
            <Search className="w-4 h-4" />
            Search
          </button>
          <button type="button" onClick={handleReset} className="btn-outline px-3 py-2.5" title="Reset Filters">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="card-surface p-12 text-center text-slate-500">Searching MySQL ride schedule...</div>
      ) : rides.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-3">
          <p className="text-lg font-bold text-navy-900">No rides matched your search criteria</p>
          <p className="text-sm text-slate-500">Try clearing the date filter or selecting another campus pickup stop.</p>
          <button onClick={handleReset} className="btn-outline">Show All Scheduled Rides</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rides.map((ride) => (
            <div key={ride.ride_id} className="card-surface p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <StatusBadge status={ride.status} />
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-campusGreen-50 text-campusGreen-700 border border-campusGreen-200">
                    <Users className="w-3.5 h-3.5" />
                    {ride.available_seats} of {ride.total_seats} seats left
                  </span>
                </div>

                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                    <MapPin className="w-4 h-4 text-campusGreen-600 shrink-0" />
                    <span>{ride.pickup_location}</span>
                    <span className="text-slate-400">→</span>
                    <span>{ride.drop_location}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDateTime(ride.departure_time)}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600">
                  <div>
                    <p className="font-semibold text-navy-900">{ride.driver_name}</p>
                    <p className="text-slate-500">{ride.vehicle_model} • {ride.vehicle_number}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {Number(ride.driver_rating).toFixed(2)}
                    </span>
                    <p className="text-[11px] text-campusGreen-700 flex items-center gap-1 justify-end mt-0.5 capitalize">
                      <BatteryCharging className="w-3 h-3" /> {ride.battery_status}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xl font-extrabold text-navy-900">
                    {formatCurrency(ride.pooled_fare_per_seat)}
                    <span className="text-xs font-normal text-slate-500"> / seat</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Total trip ₹{Number(ride.total_trip_fare).toFixed(0)} • 4-way pool
                  </p>
                </div>
                <Link to={`/rides/${ride.ride_id}`} className="btn-primary text-sm py-2.5 px-4">
                  Select Ride
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
