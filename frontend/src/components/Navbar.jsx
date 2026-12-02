import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Zap, Menu, X, LogOut, User, Search, LayoutDashboard, Car, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = (path) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
      location.pathname === path
        ? 'bg-navy-50 text-navy-900 font-semibold'
        : 'text-slate-600 hover:text-navy-900 hover:bg-slate-100'
    }`;

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'driver' ? '/driver' : '/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center shadow-sm group-hover:bg-navy-800 transition shrink-0">
            <Zap className="w-5 h-5 text-campusGreen-400" />
          </div>
          <div className="whitespace-nowrap">
            <span className="text-lg font-extrabold tracking-tight text-navy-900 block leading-none">
              E-RIDESYNC
            </span>
            <span className="text-[11px] font-medium text-campusGreen-600 tracking-wide">
              TIET Campus E-Pooling
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          <Link to="/search" className={navLinkClass('/search')}>
            <Search className="w-4 h-4" />
            Search Rides
          </Link>

          {user ? (
            <>
              <Link to={dashboardPath} className={navLinkClass(dashboardPath)}>
                {user.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : user.role === 'driver' ? (
                  <Car className="w-4 h-4" />
                ) : (
                  <LayoutDashboard className="w-4 h-4" />
                )}
                {user.role === 'admin'
                  ? 'Admin Panel'
                  : user.role === 'driver'
                  ? 'Driver Portal'
                  : 'Dashboard'}
              </Link>
              <Link to="/profile" className={navLinkClass('/profile')}>
                <User className="w-4 h-4" />
                Profile
              </Link>
              <div className="h-6 w-px bg-slate-200 mx-1" />
              <div className="text-right px-2 whitespace-nowrap">
                <p className="text-xs font-semibold text-navy-900 leading-tight">{user.full_name}</p>
                <p className="text-[11px] text-slate-500 uppercase tracking-wider">{user.roll_number}</p>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 whitespace-nowrap transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 ml-2">
              <Link to="/login" className="btn-outline py-2 px-4 text-sm">
                Login
              </Link>
              <Link to="/register" className="btn-accent py-2 px-4 text-sm">
                Register
              </Link>
            </div>
          )}
        </nav>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          <Link to="/search" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100">
            Search Rides
          </Link>
          {user ? (
            <>
              <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100">
                Dashboard
              </Link>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100">
                Profile ({user.roll_number})
              </Link>
              <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50">
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline flex-1 text-sm py-2">
                Login
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-accent flex-1 text-sm py-2">
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
