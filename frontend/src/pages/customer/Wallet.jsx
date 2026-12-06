import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/AppLayout.jsx";
import Loader from "../../components/Loader.jsx";
import api, { errorText } from "../../api/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { dateTime, money } from "../../utils/format.js";

export default function Wallet() {
  const { refreshUser } = useAuth();
  const [balance, setBalance] = useState(0);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    api
      .get("/payments/wallet")
      .then(function (res) {
        setBalance(res.data.walletBalance);
        setPayments(res.data.payments);
      })
      .then(function () {
        setLoading(false);
      });
  }

  useEffect(function () {
    load();
  }, []);

  function topUp(amount) {
    setError("");
    api
      .post("/payments/topup", { amount: amount })
      .then(function () {
        load();
        refreshUser();
      })
      .catch(function (err) {
        setError(errorText(err));
      });
  }

  return (
    <AppLayout title="Sahulat Wallet" subtitle="Simulated money for the demo. Nothing real is charged.">
      {loading ? (
        <Loader />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6">
            <div className="rounded-xl bg-harbor p-6 text-white">
              <p className="text-sm text-white/70">Available balance</p>
              <p className="mt-1 font-display text-4xl font-bold text-saffron">{money(balance)}</p>
            </div>
            <div className="card">
              <h3 className="font-bold">Add money</h3>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[1000, 5000, 10000].map(function (amount) {
                  return (
                    <button
                      key={amount}
                      className="btn-ghost"
                      onClick={function () {
                        topUp(amount);
                      }}
                    >
                      +{amount.toLocaleString()}
                    </button>
                  );
                })}
              </div>
              {error && <p className="err">{error}</p>}
            </div>
          </div>

          <div className="card lg:col-span-2">
            <h3 className="font-bold">Payment history</h3>
            {payments.length === 0 && <p className="mt-3 text-sm text-slate-text">You have not paid for any booking yet.</p>}
            <ul className="mt-3 divide-y divide-line">
              {payments.map(function (p) {
                return (
                  <li key={p._id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-semibold">{p.booking ? p.booking.trackingNumber : "Booking"}</p>
                      <p className="text-slate-text">{dateTime(p.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold">- {money(p.amount)}</span>
                      {p.booking && (
                        <Link to={"/receipt/" + p.booking._id} className="font-semibold text-sea">
                          Receipt
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
