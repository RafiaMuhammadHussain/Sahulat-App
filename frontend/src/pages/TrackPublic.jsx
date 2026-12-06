import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import StatusStepper from "../components/StatusStepper.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Loader from "../components/Loader.jsx";
import api, { errorText } from "../api/axios.js";
import { dateTime } from "../utils/format.js";

// Public page. Shows limited info only, no names, address or price.
export default function TrackPublic() {
  const { trackingNumber } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(trackingNumber || "");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(
    function () {
      setData(null);
      setError("");
      if (!trackingNumber) return;
      setLoading(true);
      api
        .get("/bookings/track/" + trackingNumber)
        .then(function (res) {
          setData(res.data.tracking);
        })
        .catch(function (err) {
          setError(errorText(err));
        })
        .then(function () {
          setLoading(false);
        });
    },
    [trackingNumber]
  );

  function onSubmit(e) {
    e.preventDefault();
    if (input.trim()) {
      navigate("/track/" + input.trim().toUpperCase());
    }
  }

  return (
    <div>
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-3xl font-bold">Track a booking</h1>
        <p className="mt-1 text-slate-text">Enter the tracking number from your receipt, for example SH-2026-0001.</p>

        <form onSubmit={onSubmit} className="mt-6 flex gap-2">
          <input className="input" placeholder="SH-2026-0001" value={input} onChange={function (e) { setInput(e.target.value); }} />
          <button className="btn-primary">Track</button>
        </form>

        {loading && <Loader />}
        {error && <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-coral">{error}</p>}

        {data && (
          <div className="card mt-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-2xl font-bold">{data.trackingNumber}</p>
                <p className="text-sm text-slate-text">
                  {data.category} in {data.area}, scheduled for {dateTime(data.scheduledFor)}
                </p>
              </div>
              <StatusBadge status={data.status} />
            </div>
            <StatusStepper status={data.status} />
            <h3 className="mt-8 font-bold">History</h3>
            <ul className="mt-3 space-y-2">
              {data.history.map(function (h, i) {
                return (
                  <li key={i} className="flex justify-between rounded-lg bg-mist px-3 py-2 text-sm">
                    <span className="font-semibold">{h.status}</span>
                    <span className="text-slate-text">{dateTime(h.at)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
