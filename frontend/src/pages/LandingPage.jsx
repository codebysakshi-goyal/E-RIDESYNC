import { Link } from 'react-router-dom';
import {
  Zap,
  ShieldCheck,
  Users,
  MapPin,
  Clock,
  IndianRupee,
  Lock,
  Star,
  ArrowRight,
  Database,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';

export default function LandingPage() {
  const steps = [
    {
      num: '01',
      title: 'Driver Posts Campus Ride',
      desc: 'Verified TIET e-cart drivers publish routes (e.g., Hostel Q to CSED at 8:50 AM) with 4 seats and ₹40 total trip fare.',
    },
    {
      num: '02',
      title: 'Students Search & Pool',
      desc: 'Search across 25 predefined campus stops (Hostels A–T, CSED, TSLAS, COS, Sports Complex, Campus Gates) and book seats atomically.',
    },
    {
      num: '03',
      title: '4-Digit Boarding OTP',
      desc: 'Every confirmed booking generates a unique 4-digit boarding OTP. The driver verifies it before departure.',
    },
    {
      num: '04',
      title: 'Fair Fare Split & Rating',
      desc: '₹40 divides equally among 4 passengers (₹10 each). After trip completion, students rate drivers to update live averages.',
    },
  ];

  const features = [
    {
      icon: Lock,
      title: 'ACID Concurrency Control',
      desc: 'MySQL START TRANSACTION + SELECT ... FOR UPDATE row locking guarantees two students can never book the same last seat.',
    },
    {
      icon: Database,
      title: 'Automated SQL Triggers',
      desc: 'Database triggers automatically decrement seats on booking, restore seats on cancellation, and block negative or over-capacity counts.',
    },
    {
      icon: IndianRupee,
      title: 'Transparent ₹10 Fare Pooling',
      desc: 'Full 4-passenger rides split ₹40 into ₹10 per student, with clear partial-occupancy equal-split settlement at completion.',
    },
    {
      icon: MapPin,
      title: '25 TIET Campus Stops',
      desc: 'Covers Hostels A through T, CSED, TSLAS, COS, Sports Complex, and Campus Gates with structured zone lookups.',
    },
    {
      icon: ShieldCheck,
      title: 'OTP-Verified Boarding',
      desc: '4-digit OTP tokens stored in OTP_VERIFICATIONS ensure only verified students board the electric shuttle.',
    },
    {
      icon: Star,
      title: 'Role-Based Dashboards',
      desc: 'Dedicated JWT-protected portals for Students, Drivers, and Campus Transport Admins with live traffic analytics.',
    },
  ];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_top_right,_#10b981_0%,_transparent_45%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative z-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-campusGreen-500/15 border border-campusGreen-400/30 text-campusGreen-300 text-xs font-semibold tracking-wide uppercase">
              <Zap className="w-3.5 h-3.5" />
              Thapar Institute of Engineering &amp; Technology
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.12]">
              E-RIDESYNC
              <span className="block text-campusGreen-400 text-2xl sm:text-3xl font-bold mt-2">
                Intelligent Campus E-Ride Pooling &amp; Management System
              </span>
            </h1>

            <p className="text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
              Book zero-emission campus electric shuttles between Hostels A–T, CSED, TSLAS, COS, Sports Complex, and Campus Gates. Share a ₹40 trip equally among 4 students for just ₹10 per seat — backed by a 3NF MySQL database with ACID row locking, triggers, views, and stored procedures.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/register" className="btn-accent px-6 py-3 text-base">
                Student Register
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold bg-white text-navy-900 hover:bg-slate-100 transition text-base">
                Login to Portal
              </Link>
              <Link to="/search" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold border border-white/25 text-white hover:bg-white/10 transition text-base">
                Explore Live Rides
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg">
              <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                <p className="text-2xl font-extrabold text-campusGreen-400">₹10</p>
                <p className="text-xs text-slate-300">Per seat (4-person pool)</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                <p className="text-2xl font-extrabold text-white">25</p>
                <p className="text-xs text-slate-300">TIET Campus Hubs</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                <p className="text-2xl font-extrabold text-campusGreen-400">9 Tables</p>
                <p className="text-xs text-slate-300">3NF MySQL Schema</p>
              </div>
            </div>
          </div>

          {/* Live Route Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-campusGreen-600">
                    Sample Campus Pool
                  </span>
                  <h3 className="text-lg font-bold text-navy-900">Morning Lecture Shuttle</h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-campusGreen-50 text-campusGreen-700 text-xs font-bold border border-campusGreen-200">
                  4 Seats • EV
                </span>
              </div>

              <div className="space-y-3 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-campusGreen-500" />
                    <span className="font-semibold text-navy-900">Hostel Q</span>
                  </div>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> 8:50 AM
                  </span>
                </div>
                <div className="ml-1 border-l-2 border-dashed border-slate-300 h-5" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-navy-800" />
                    <span className="font-semibold text-navy-900">CSED Academic Block</span>
                  </div>
                  <span className="text-xs font-semibold text-campusGreen-700">₹40 Total</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-xl bg-navy-50 border border-navy-100">
                  <p className="text-xs text-slate-500">Pooled Share (4/4)</p>
                  <p className="text-xl font-extrabold text-navy-900">₹10.00 / seat</p>
                </div>
                <div className="p-3 rounded-xl bg-campusGreen-50 border border-campusGreen-100">
                  <p className="text-xs text-slate-500">Boarding Security</p>
                  <p className="text-base font-bold text-campusGreen-700">4-Digit OTP</p>
                </div>
              </div>

              <Link to="/search" className="btn-primary w-full py-3">
                Find Available Campus Rides
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-campusGreen-600">
              About The Project
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900">
              Built for Thapar Campus Commutes &amp; MCA DBMS Excellence
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Every morning at Thapar Institute of Engineering and Technology (TIET), hundreds of students commute between distant residential hostels (Hostel A through Hostel T) and academic hubs like CSED, TSLAS, COS, and the Sports Complex. Uncoordinated e-rickshaw trips cause congestion, fare disputes, and empty seats.
            </p>
            <p className="text-slate-600 leading-relaxed">
              <strong>E-RIDESYNC</strong> solves this with structured seat pooling, automated MySQL triggers, row-locked ACID booking transactions, stored procedures, database views, and multi-table SQL joins for verifiable receipts and traffic analytics.
            </p>
          </div>

          <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
            {[
              { label: 'Database Engine', val: 'MySQL 8.4 (InnoDB)' },
              { label: 'Normalization', val: 'Strict 3NF (9 Tables)' },
              { label: 'Concurrency Lock', val: 'SELECT ... FOR UPDATE' },
              { label: 'Security', val: 'JWT + bcrypt + Prepared SQL' },
            ].map((item) => (
              <div key={item.label} className="card-surface p-5">
                <CheckCircle2 className="w-5 h-5 text-campusGreen-600 mb-2" />
                <p className="text-xs font-semibold text-slate-500 uppercase">{item.label}</p>
                <p className="text-base font-bold text-navy-900 mt-0.5">{item.val}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-slate-50 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-campusGreen-600">
              End-To-End Workflow
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900 mt-1">How E-RIDESYNC Works</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div key={step.num} className="card-surface p-6 relative">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-navy-900 text-campusGreen-400 font-extrabold text-sm mb-4">
                  {step.num}
                </span>
                <h3 className="text-lg font-bold text-navy-900 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-campusGreen-600">
            System Capabilities
          </span>
          <h2 className="text-3xl font-extrabold text-navy-900 mt-1">
            Engineered with Real DBMS Principles
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card-surface p-6">
                <div className="w-11 h-11 rounded-xl bg-campusGreen-50 border border-campusGreen-200 flex items-center justify-center text-campusGreen-700 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-navy-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Student Team Details (Cover Info) */}
      <section className="bg-navy-900 text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-campusGreen-300 text-xs font-semibold uppercase mb-3">
              <GraduationCap className="w-4 h-4" />
              MCA DBMS Lab Evaluation Project
            </div>
            <h2 className="text-3xl font-extrabold">Project Team &amp; Academic Details</h2>
            <p className="text-slate-300 text-sm mt-2">
              Project: E-RIDESYNC • Subject: Database Management System (DBMS) • Academic Level: MCA • Purpose: DBMS Lab Evaluation
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-6 backdrop-blur">
              <span className="text-xs font-bold uppercase tracking-wider text-campusGreen-400">
                Student 1
              </span>
              <h3 className="text-xl font-bold mt-1">Sakshi Goyal</h3>
              <p className="text-slate-300 text-sm mt-1">Roll Number: <span className="font-mono font-semibold text-white">2026010102</span></p>
              <p className="text-slate-400 text-xs mt-2">Program: Master of Computer Applications (MCA), TIET</p>
            </div>

            <div className="bg-white/10 border border-white/15 rounded-2xl p-6 backdrop-blur">
              <span className="text-xs font-bold uppercase tracking-wider text-campusGreen-400">
                Student 2
              </span>
              <h3 className="text-xl font-bold mt-1">Shreeya Bhatia</h3>
              <p className="text-slate-300 text-sm mt-1">Roll Number: <span className="font-mono font-semibold text-white">2026010111</span></p>
              <p className="text-slate-400 text-xs mt-2">Program: Master of Computer Applications (MCA), TIET</p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/login" className="btn-accent px-7 py-3">
              Launch Application (Login)
            </Link>
            <Link to="/register" className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-semibold bg-white text-navy-900 hover:bg-slate-100 transition">
              Register New Student
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
