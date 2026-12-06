import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/AppLayout.jsx";
import Avatar from "../../components/Avatar.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Loader from "../../components/Loader.jsx";
import api, { errorText } from "../../api/axios.js";
import { useSocket } from "../../context/SocketContext.jsx";
import { NEXT_STATUS, dateTime, money } from "../../utils/format.js";

export default function Jobs() {
  const socket = useSocket();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    api
      .get("/bookings")
      .then(function (res) {
        setJobs(res.data.bookings);
      })
      .then(function () {
        setLoading(false);
      });
  }

  useEffect(function () {
    load();
  }, []);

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

  function change(id, status) {
    setError("");
    api
      .patch("/bookings/" + id + "/status", { status: status })
      .then(load)
      .catch(function (err) {
        setError(errorText(err));
      });
  }

  return (
    <AppLayout title="My jobs" subtitle="Move each job forward as you work. The customer sees every change live.">
      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-coral">{error}</p>}
      {loading ? (
        <Loader />
      ) : jobs.length === 0 ? (
        <div className="card text-center text-slate-text">No jobs yet. Once you are verified, customer requests will appear here.</div>
      ) : (
        <div className="space-y-3">
          {jobs.map(function (b) {
            const next = NEXT_STATUS[b.status];
            return (
              <div key={b._id} className="card flex flex-wrap items-center gap-4">
                <Avatar name={b.customer.name} size="h-12 w-12 text-base" />
                <div className="min-w-0 flex-1">
                  <Link to={"/bookings/" + b._id} className="font-bold hover:text-sea">
                    {b.trackingNumber}
                  </Link>
                  <p className="text-sm text-slate-text">
                    {b.customer.name} | {b.address}
                  </p>
                  <p className="text-sm text-slate-text">
                    {dateTime(b.scheduledFor)} | {money(b.price)} | {b.paymentStatus}
                  </p>
                </div>
                <StatusBadge status={b.status} />
                <div className="flex gap-2">
                  {next && (
                    <button
                      className="btn-primary"
                      onClick={function () {
                        change(b._id, next);
                      }}
                    >
                      Mark as {next}
                    </button>
                  )}
                  {(b.status === "Requested" || b.status === "Accepted") && b.paymentStatus === "Unpaid" && (
                    <button
                      className="btn-ghost"
                      onClick={function () {
                        change(b._id, "Cancelled");
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
