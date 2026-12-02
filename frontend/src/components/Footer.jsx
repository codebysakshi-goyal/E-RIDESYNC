import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-xl bg-navy-800 flex items-center justify-center">
              <Zap className="w-5 h-5 text-campusGreen-400" />
            </div>
            <div>
              <p className="font-bold text-white leading-none">E-RIDESYNC</p>
              <p className="text-xs text-campusGreen-400">TIET Campus E-Mobility</p>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            An Intelligent Campus E-Ride Pooling &amp; Management System built for Thapar Institute of Engineering and Technology.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            MCA DBMS Lab Evaluation
          </h4>
          <ul className="text-sm space-y-1.5 text-slate-400">
            <li><span className="text-slate-200 font-medium">Student 1:</span> Sakshi Goyal (2026010102)</li>
            <li><span className="text-slate-200 font-medium">Student 2:</span> Shreeya Bhatia (2026010111)</li>
            <li><span className="text-slate-200 font-medium">Subject:</span> Database Management System (DBMS)</li>
            <li><span className="text-slate-200 font-medium">Level:</span> Master of Computer Applications (MCA)</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
            Quick Navigation
          </h4>
          <div className="flex flex-col space-y-1.5 text-sm">
            <Link to="/search" className="hover:text-campusGreen-400 transition">Search Campus Rides</Link>
            <Link to="/login" className="hover:text-campusGreen-400 transition">Student / Driver / Admin Login</Link>
            <Link to="/register" className="hover:text-campusGreen-400 transition">Student Registration</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-navy-800/80 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} E-RIDESYNC — Thapar Institute of Engineering &amp; Technology (TIET). Built with MySQL 8.4 (3NF + ACID), Express &amp; React.
      </div>
    </footer>
  );
}
