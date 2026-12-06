import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/AppLayout.jsx";
import Avatar from "../../components/Avatar.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Loader from "../../components/Loader.jsx";
import api from "../../api/axios.js";
import { useSocket } from "../../context/SocketContext.jsx";
import { dateTime, money } from "../../utils/format.js";

const FILTERS = ["", "Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"];

export default function MyBookings() {
  const socket = useSocket();
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  function load() {
    api
      .get("/bookings", { params: { status: status } })
      .then(function (res) {
        setBookings(res.data.bookings);
      })
      .then(function () {
        setLoading(false);
      });
  }

  useEffect(
    function () {
      load();
    },
    [status]
  );

  // Reload when the provider changes a status
  useEffect(
    function () {
      if (!socket) return;
      socket.on("booking:updated", load);
      return function () {
        socket.off("booking:updated", load);
      };
    },
    [socket, status]
  );

  return (
    <AppLayout
      title="My bookings"
      subtitle="Status changes appear here the moment your provider makes them."
      action={
        <Link to="/services" className="btn-primary">
          Book a service
        </Link>
      }
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map(function (f) {
          return (
            <button
              key={f || "all"}
              onClick={function () {
                setStatus(f);
              }}
              className={"rounded-full border px-3 py-1.5 text-sm font-semibold " + (status === f ? "border-sea bg-sea text-white" : "border-line bg-white")}
            >
              {f || "All"}
            </button>
          );
        })}
      </div>

      {loading ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <div className="card text-center text-slate-text">You have no bookings here yet. Find a service to get started.</div>
      ) : (
        <div className="space-y-3">
          {bookings.map(function (b) {
            const name = b.provider && b.provider.user ? b.provider.user.name : "Provider";
            return (
              <Link key={b._id} to={"/bookings/" + b._id} className="card flex flex-wrap items-center gap-4 hover:border-sea">
                <Avatar name={name} size="h-12 w-12 text-base" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{b.provider ? b.provider.serviceTitle : b.category}</p>
                  <p className="text-sm text-slate-text">
                    {b.trackingNumber} with {name}
                  </p>
                  <p className="text-sm text-slate-text">{dateTime(b.scheduledFor)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={b.status} />
                  <StatusBadge status={b.paymentStatus} />
                  <span className="font-bold">{money(b.price)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
