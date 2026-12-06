import { useEffect, useState } from "react";
import AppLayout from "../../components/AppLayout.jsx";
import StatCard from "../../components/StatCard.jsx";
import Loader from "../../components/Loader.jsx";
import api from "../../api/axios.js";
import { useSocket } from "../../context/SocketContext.jsx";
import { money } from "../../utils/format.js";

// Simple horizontal bars made with plain divs
function BarList({ title, rows, showRevenue }) {
  const max = Math.max.apply(
    null,
    rows.map(function (r) {
      return r.count;
    }).concat([1])
  );

  return (
    <div className="card">
      <h3 className="font-bold">{title}</h3>
      {rows.length === 0 && <p className="mt-3 text-sm text-slate-text">No data yet.</p>}
      <div className="mt-4 space-y-3">
        {rows.map(function (row) {
          return (
            <div key={row.label}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-semibold">{row.label}</span>
                <span className="text-slate-text">
                  {row.count} bookings{showRevenue ? " | " + money(row.revenue) : ""}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-mist">
                <div className="h-2.5 rounded-full bg-sea" style={{ width: (row.count / max) * 100 + "%" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const socket = useSocket();
  const [stats, setStats] = useState(null);

  function load() {
    api.get("/admin/stats").then(function (res) {
      setStats(res.data);
    });
  }

  useEffect(function () {
    load();
  }, []);

  useEffect(
    function () {
      if (!socket) return;
      socket.on("notification:new", load);
      return function () {
        socket.off("notification:new", load);
      };
    },
    [socket]
  );

  if (!stats) {
    return (
      <AppLayout title="Admin dashboard">
        <Loader />
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Admin dashboard" subtitle="A live view of the whole marketplace.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total bookings" value={stats.totals.bookings} />
        <StatCard label="Revenue (simulated)" value={money(stats.totals.revenue)} />
        <StatCard label="Customers" value={stats.totals.customers} />
        <StatCard label="Verified providers" value={stats.totals.providers} />
        <StatCard label="Pending applications" value={stats.totals.pendingApplications} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <BarList title="Bookings by status" rows={stats.byStatus} />
        <BarList title="Bookings by category" rows={stats.byCategory} showRevenue />
        <BarList title="Bookings by area" rows={stats.byArea} showRevenue />
      </div>
    </AppLayout>
  );
}
