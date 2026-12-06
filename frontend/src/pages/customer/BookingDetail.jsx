import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../../components/AppLayout.jsx";
import Avatar from "../../components/Avatar.jsx";
import StatusStepper from "../../components/StatusStepper.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Loader from "../../components/Loader.jsx";
import api, { errorText } from "../../api/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useSocket } from "../../context/SocketContext.jsx";
import { NEXT_STATUS, dateTime, money, newKey } from "../../utils/format.js";

// One page for all roles. The buttons shown depend on the role.
export default function BookingDetail() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const socket = useSocket();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  // The same key is reused if the customer taps Pay again, so the charge happens once
  const [payKey] = useState(newKey());

  function load() {
    api
      .get("/bookings/" + id)
      .then(function (res) {
        setBooking(res.data.booking);
      })
      .catch(function (err) {
        setError(errorText(err));
      });
  }

  useEffect(
    function () {
      load();
    },
    [id]
  );

  // Live update when the other side changes the status
  useEffect(
    function () {
      if (!socket) return;
      function onUpdate(data) {
        if (data.bookingId === id) load();
      }
      socket.on("booking:updated", onUpdate);
      return function () {
        socket.off("booking:updated", onUpdate);
      };
    },
    [socket, id]
  );

  function changeStatus(status) {
    setError("");
    setMessage("");
    setBusy(true);
    api
      .patch("/bookings/" + id + "/status", { status: status })
      .then(function (res) {
        setMessage("Status changed to " + status);
        load();
      })
      .catch(function (err) {
        setError(errorText(err));
      })
      .then(function () {
        setBusy(false);
      });
  }

  function pay() {
    setError("");
    setMessage("");
    setBusy(true);
    api
      .post("/payments/pay/" + id, {}, { headers: { "Idempotency-Key": payKey } })
      .then(function (res) {
        setMessage(res.data.duplicate ? "This booking was already paid. You were not charged again." : "Payment successful.");
        load();
        refreshUser();
      })
      .catch(function (err) {
        setError(errorText(err));
      })
      .then(function () {
        setBusy(false);
      });
  }

  function sendReview() {
    setError("");
    api
      .post("/reviews/" + id, { rating: rating, reviewText: reviewText })
      .then(function () {
        setMessage("Thank you for your review.");
        load();
      })
      .catch(function (err) {
        setError(errorText(err));
      });
  }

  if (!booking) {
    return (
      <AppLayout title="Booking details">
        {error ? <p className="rounded-lg bg-red-50 px-4 py-3 text-coral">{error}</p> : <Loader />}
      </AppLayout>
    );
  }

  const providerName = booking.provider && booking.provider.user ? booking.provider.user.name : "Provider";
  const isCustomer = user.role === "customer";
  const isProvider = user.role === "provider";
  const next = NEXT_STATUS[booking.status];
  const canCancel = (booking.status === "Requested" || booking.status === "Accepted") && booking.paymentStatus === "Unpaid";

  return (
    <AppLayout
      title={booking.trackingNumber}
      subtitle={booking.provider ? booking.provider.serviceTitle : booking.category}
      action={
        <div className="flex gap-2">
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
        </div>
      }
    >
      {message && <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{message}</p>}
      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-coral">{error}</p>}

      <div className="card mb-6">
        <StatusStepper status={booking.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card">
            <h3 className="font-bold">Details</h3>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-text">Date and time</dt>
                <dd className="font-semibold">{dateTime(booking.scheduledFor)}</dd>
              </div>
              <div>
                <dt className="text-slate-text">Price</dt>
                <dd className="font-semibold">{money(booking.price)}</dd>
              </div>
              <div>
                <dt className="text-slate-text">Area</dt>
                <dd className="font-semibold">{booking.area}</dd>
              </div>
              <div>
                <dt className="text-slate-text">Address</dt>
                <dd className="font-semibold">{booking.address}</dd>
              </div>
              {booking.notes && (
                <div className="sm:col-span-2">
                  <dt className="text-slate-text">Notes</dt>
                  <dd className="font-semibold">{booking.notes}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="card">
            <h3 className="font-bold">Status history</h3>
            <ul className="mt-3 space-y-2">
              {booking.history.map(function (h, i) {
                return (
                  <li key={i} className="flex justify-between rounded-lg bg-mist px-3 py-2 text-sm">
                    <span className="font-semibold">{h.status}</span>
                    <span className="text-slate-text">{dateTime(h.at)}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {isCustomer && booking.status === "Completed" && !booking.rating && (
            <div className="card">
              <h3 className="font-bold">Rate this service</h3>
              <div className="mt-3 flex gap-2">
                {[1, 2, 3, 4, 5].map(function (n) {
                  return (
                    <button
                      key={n}
                      onClick={function () {
                        setRating(n);
                      }}
                      className={"h-10 w-10 rounded-lg border font-bold " + (n <= rating ? "border-saffron bg-saffron" : "border-line bg-white")}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
              <textarea
                rows="3"
                className="input mt-3"
                placeholder="Tell others how it went (optional)"
                value={reviewText}
                onChange={function (e) {
                  setReviewText(e.target.value);
                }}
              />
              <button onClick={sendReview} className="btn-primary mt-3">
                Submit review
              </button>
            </div>
          )}

          {booking.rating && (
            <div className="card">
              <h3 className="font-bold">Your review</h3>
              <p className="mt-2 text-sm">You rated this {booking.rating}/5.</p>
              {booking.reviewText && <p className="text-sm text-slate-text">{booking.reviewText}</p>}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="font-bold">{isProvider ? "Customer" : "Provider"}</h3>
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={isProvider ? booking.customer.name : providerName} size="h-12 w-12 text-base" />
              <div>
                <p className="font-bold">{isProvider ? booking.customer.name : providerName}</p>
                {isProvider && booking.customer.phone && <p className="text-sm text-slate-text">{booking.customer.phone}</p>}
              </div>
            </div>
          </div>

          <div className="card space-y-3">
            <h3 className="font-bold">Actions</h3>

            {isCustomer && booking.paymentStatus === "Unpaid" && booking.status !== "Cancelled" && (
              <button onClick={pay} disabled={busy} className="btn-saffron w-full">
                Pay {money(booking.price)} from wallet
              </button>
            )}
            {isCustomer && booking.paymentStatus === "Paid" && (
              <Link to={"/receipt/" + booking._id} className="btn-primary w-full">
                View receipt
              </Link>
            )}
            {isProvider && next && (
              <button onClick={function () { changeStatus(next); }} disabled={busy} className="btn-primary w-full">
                Mark as {next}
              </button>
            )}
            {(isCustomer || isProvider) && canCancel && (
              <button onClick={function () { changeStatus("Cancelled"); }} disabled={busy} className="btn-ghost w-full">
                Cancel booking
              </button>
            )}
            {user.role === "admin" && <p className="text-sm text-slate-text">Admins can view bookings but not change them.</p>}
            {(booking.status === "Completed" || booking.status === "Cancelled") && !(isCustomer && booking.paymentStatus === "Paid") && (
              <p className="text-sm text-slate-text">No more actions for this booking.</p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
