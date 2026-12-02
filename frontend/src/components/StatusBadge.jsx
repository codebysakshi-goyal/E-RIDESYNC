export default function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();
  const map = {
    scheduled: 'bg-navy-50 text-navy-800 border-navy-200',
    in_progress: 'bg-amber-50 text-amber-800 border-amber-200',
    confirmed: 'bg-campusGreen-50 text-campusGreen-700 border-campusGreen-200',
    boarded: 'bg-sky-50 text-sky-800 border-sky-200',
    completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    paid: 'bg-campusGreen-50 text-campusGreen-700 border-campusGreen-200',
    adjusted: 'bg-amber-50 text-amber-800 border-amber-200',
    refunded: 'bg-slate-100 text-slate-700 border-slate-300',
    verified: 'bg-campusGreen-50 text-campusGreen-700 border-campusGreen-200',
  };

  const classes = map[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${classes}`}>
      {normalized.replace('_', ' ')}
    </span>
  );
}
