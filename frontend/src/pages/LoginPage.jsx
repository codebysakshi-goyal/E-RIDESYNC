import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/formatters';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [rollNumber, setRollNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await login(rollNumber, password);
      const role = data.user?.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'driver') navigate('/driver');
      else navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid roll number or password.'));
    }
  };

  const fillDemo = (roll, pass) => {
    setRollNumber(roll);
    setPassword(pass);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-slate-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md space-y-5">
        <div className="card-surface p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-navy-900 text-campusGreen-400 flex items-center justify-center">
              <LogIn className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-navy-900">Portal Login</h1>
              <p className="text-sm text-slate-500">Sign in using your TIET Roll Number or ID</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">
                Roll Number / User ID
              </label>
              <input
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="e.g., 2026010102 or DRV-101"
                className="input-field uppercase"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-field"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading ? 'Authenticating...' : 'Login with JWT'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-6">
            New TIET student?{' '}
            <Link to="/register" className="font-semibold text-campusGreen-600 hover:text-campusGreen-700">
              Create an account
            </Link>
          </p>
        </div>

        {/* Lab Evaluation Demo Quick-Fill */}
        <div className="card-surface p-5 bg-white">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-800 mb-3">
            <KeyRound className="w-4 h-4 text-campusGreen-600" />
            Lab Evaluation Demo Credentials (Click to Autofill)
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillDemo('2026010102', 'Student@123')}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-campusGreen-500 hover:bg-campusGreen-50 text-left transition"
            >
              <p className="font-bold text-navy-900">Student: Sakshi</p>
              <p className="text-slate-500">2026010102</p>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('2026010111', 'Student@123')}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-campusGreen-500 hover:bg-campusGreen-50 text-left transition"
            >
              <p className="font-bold text-navy-900">Student: Shreeya</p>
              <p className="text-slate-500">2026010111</p>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('DRV-101', 'Driver@123')}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-navy-500 hover:bg-navy-50 text-left transition"
            >
              <p className="font-bold text-navy-900">Driver: Rajesh</p>
              <p className="text-slate-500">DRV-101</p>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('ADMIN-001', 'Admin@123')}
              className="p-2.5 rounded-xl border border-slate-200 hover:border-navy-500 hover:bg-navy-50 text-left transition"
            >
              <p className="font-bold text-navy-900">Admin Portal</p>
              <p className="text-slate-500">ADMIN-001</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
