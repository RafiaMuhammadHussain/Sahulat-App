import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import AppLayout from "../../components/AppLayout.jsx";
import Loader from "../../components/Loader.jsx";
import { Logo } from "../../components/Navbar.jsx";
import api, { errorText } from "../../api/axios.js";
import { dateTime, money } from "../../utils/format.js";

export default function Receipt() {
  const { bookingId } = useParams();
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");

  useEffect(
    function () {
      api
        .get("/payments/receipt/" + bookingId)
        .then(function (res) {
          setPayment(res.data.payment);
        })
        .catch(function (err) {
          setError(errorText(err));
        });
    },
    [bookingId]
  );

  if (!payment) {
    return (
      <AppLayout title="Receipt">
        {error ? <p className="rounded-lg bg-red-50 px-4 py-3 text-coral">{error}</p> : <Loader />}
      </AppLayout>
    );
  }

  const booking = payment.booking;
  const providerName = booking.provider && booking.provider.user ? booking.provider.user.name : "Provider";
  // Scanning the QR opens the public tracking page
  const trackUrl = window.location.origin + "/track/" + booking.trackingNumber;

  return (
    <AppLayout
      title="Receipt"
      action={
        <button className="btn-ghost" onClick={function () { window.print(); }}>
          Print receipt
        </button>
      }
    >
      <div className="card mx-auto max-w-xl">
        <div className="flex items-start justify-between border-b border-dashed border-line pb-4">
          <Logo />
          <div className="text-right text-sm">
            <p className="font-bold">{payment.receiptNumber}</p>
            <p className="text-slate-text">{dateTime(payment.createdAt)}</p>
          </div>
        </div>

        <dl className="my-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-text">Service</dt>
            <dd className="font-semibold">{booking.provider ? booking.provider.serviceTitle : booking.category}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-text">Provider</dt>
            <dd className="font-semibold">{providerName}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-text">Customer</dt>
            <dd className="font-semibold">{payment.customer.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-text">Tracking number</dt>
            <dd className="font-semibold">{booking.trackingNumber}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-text">Scheduled for</dt>
            <dd className="font-semibold">{dateTime(booking.scheduledFor)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-text">Paid from</dt>
            <dd className="font-semibold">Sahulat Wallet</dd>
          </div>
        </dl>

        <div className="flex items-center justify-between rounded-lg bg-sea-soft px-4 py-4">
          <span className="font-bold text-harbor">Total paid</span>
          <span className="font-display text-3xl font-bold text-harbor">{money(payment.amount)}</span>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <QRCodeSVG value={trackUrl} size={96} />
          <p className="text-sm text-slate-text">Scan to open the public tracking page for this booking. It shows the status only, no personal details.</p>
        </div>
      </div>
    </AppLayout>
  );
}
