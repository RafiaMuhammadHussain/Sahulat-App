import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/AppLayout.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Loader from "../../components/Loader.jsx";
import api from "../../api/axios.js";
import { AREAS, CATEGORIES, dateTime, money } from "../../utils/format.js";

const STATUSES = ["Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"];

export default function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");

  useEffect(
    function () {
      setLoading(true);
      api
        .get("/bookings", { params: { search: search, status: status, category: category, area: area } })
        .then(function (res) {
          setBookings(res.data.bookings);
        })
        .then(function () {
          setLoading(false);
        });
    },
    [search, status, category, area]
  );

  // Builds a CSV file in the browser and downloads it
  function exportCsv() {
    const rows = [["Tracking", "Customer", "Provider", "Category", "Area", "Status", "Payment", "Price", "Scheduled"]];
    bookings.forEach(function (b) {
      rows.push([
        b.trackingNumber,
        b.customer ? b.customer.name : "",
        b.provider && b.provider.user ? b.provider.user.name : "",
        b.category,
        b.area,
        b.status,
        b.paymentStatus,
        b.price,
        new Date(b.scheduledFor).toISOString(),
      ]);
    });
    const text = rows
      .map(function (row) {
        return row
          .map(function (cell) {
            return '"' + String(cell).replace(/"/g, '""') + '"';
          })
          .join(",");
      })
      .join("\n");
    const blob = new Blob([text], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "sahulat-bookings.csv";
    link.click();
  }

  return (
    <AppLayout
      title="All bookings"
      subtitle="Search and filter every booking on the platform."
      action={
        <button className="btn-ghost" onClick={exportCsv} disabled={bookings.length === 0}>
          Export CSV
        </button>
      }
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          className="input"
          placeholder="Search tracking number"
          value={search}
          onChange={function (e) {
            setSearch(e.target.value);
          }}
        />
        <select className="input" value={status} onChange={function (e) { setStatus(e.target.value); }}>
          <option value="">All statuses</option>
          {STATUSES.map(function (s) {
            return <option key={s}>{s}</option>;
          })}
        </select>
        <select className="input" value={category} onChange={function (e) { setCategory(e.target.value); }}>
          <option value="">All categories</option>
          {CATEGORIES.map(function (c) {
            return <option key={c}>{c}</option>;
          })}
        </select>
        <select className="input" value={area} onChange={function (e) { setArea(e.target.value); }}>
          <option value="">All areas</option>
          {AREAS.map(function (a) {
            return <option key={a}>{a}</option>;
          })}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <div className="card text-center text-slate-text">No bookings match these filters.</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-line bg-mist text-slate-text">
              <tr>
                <th className="px-4 py-3">Tracking</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Scheduled</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(function (b) {
                return (
                  <tr key={b._id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-semibold">
                      <Link to={"/bookings/" + b._id} className="text-sea hover:underline">
                        {b.trackingNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{b.customer ? b.customer.name : ""}</td>
                    <td className="px-4 py-3">{b.provider && b.provider.user ? b.provider.user.name : ""}</td>
                    <td className="px-4 py-3">{b.category}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-3">{money(b.price)}</td>
                    <td className="px-4 py-3">{dateTime(b.scheduledFor)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
