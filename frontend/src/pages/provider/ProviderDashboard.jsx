import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/AppLayout.jsx";
import StatCard from "../../components/StatCard.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Loader from "../../components/Loader.jsx";
import api from "../../api/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useSocket } from "../../context/SocketContext.jsx";
import { dateTime, money } from "../../utils/format.js";

export default function ProviderDashboard() {
  const { user, refreshUser } = useAuth();
  const socket = useSocket();
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  function load() {
    Promise.all([api.get("/providers/me"), api.get("/bookings")])
      .then(function (res) {
        setProfile(res[0].data.provider);
        setBookings(res[1].data.bookings);
        refreshUser();
      })
      .then(function () {
        setLoading(false);
      });
  }

  useEffect(function () {
    load();
  }, []);

  // New job requests appear live
  useEffect(
    function () {
      if (!socket) return;
      socket.on("booking:new", load);
      socket.on("booking:updated", load);
      return function () {
        socket.off("booking:new", load);
        socket.off("booking:updated", load);
      };
    },
    [socket]
  );

  if (loading) {
    return (
      <AppLayout title="Provider overview">
        <Loader />
      </AppLayout>
    );
  }

  if (!profile) {
    return (
      <AppLayout title={"Welcome, " + user.name}>
        <div className="card max-w-xl">
          <h3 className="text-xl font-bold">Start your provider application</h3>
          <p className="mt-2 text-slate-text">Upload your documents and describe your service. An admin will verify you before customers can book you.</p>
          <Link to="/provider/apply" className="btn-primary mt-4">
            Apply now
          </Link>
        </div>
      </AppLayout>
    );
  }

  const active = bookings.filter(function (b) {
    return b.status !== "Completed" && b.status !== "Cancelled";
  });
  const newRequests = bookings.filter(function (b) {
    return b.status === "Requested";
  });

  return (
    <AppLayout title="Provider overview" subtitle={profile.serviceTitle} action={<StatusBadge status={profile.status} />}>
      {profile.status !== "verified" && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your application is {profile.status}. You will receive job requests once an admin verifies you.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Trust score" value={profile.trustScore + "/100"} hint="From ratings and completed jobs" />
        <StatCard label="Completed jobs" value={profile.completedJobs} />
        <StatCard label="Rating" value={profile.ratingAverage || "New"} hint={profile.ratingCount + " reviews"} />
        <StatCard label="Earnings balance" value={money(user.walletBalance)} />
      </div>

      <div className="card mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold">
            Active jobs ({active.length}) | New requests ({newRequests.length})
          </h3>
          <Link to="/provider/jobs" className="text-sm font-semibold text-sea">
            See all jobs
          </Link>
        </div>
        {active.length === 0 && <p className="text-sm text-slate-text">No active jobs right now. New requests show up here instantly.</p>}
        <ul className="divide-y divide-line">
          {active.slice(0, 5).map(function (b) {
            return (
              <li key={b._id}>
                <Link to={"/bookings/" + b._id} className="flex items-center justify-between py-3 text-sm hover:text-sea">
                  <div>
                    <p className="font-semibold">{b.trackingNumber}</p>
                    <p className="text-slate-text">
                      {b.customer.name}, {dateTime(b.scheduledFor)}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </AppLayout>
  );
}
