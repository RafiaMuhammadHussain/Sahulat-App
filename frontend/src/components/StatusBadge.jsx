const COLORS = {
  Requested: "bg-amber-100 text-amber-800",
  Accepted: "bg-sky-100 text-sky-800",
  "On the way": "bg-indigo-100 text-indigo-800",
  "In Progress": "bg-violet-100 text-violet-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
  Paid: "bg-emerald-100 text-emerald-800",
  Unpaid: "bg-slate-100 text-slate-700",
  pending: "bg-amber-100 text-amber-800",
  verified: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={
        "inline-block rounded-full px-2.5 py-1 text-xs font-bold " + (COLORS[status] || "bg-slate-100 text-slate-700")
      }
    >
      {status}
    </span>
  );
}
