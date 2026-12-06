import { useEffect, useState } from "react";
import AppLayout from "../../components/AppLayout.jsx";
import ServiceCard from "../../components/ServiceCard.jsx";
import Loader from "../../components/Loader.jsx";
import api from "../../api/axios.js";
import { AREAS, CATEGORIES } from "../../utils/format.js";

export default function Services() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");

  // Reload the list whenever a filter changes
  useEffect(
    function () {
      setLoading(true);
      api
        .get("/providers", { params: { search: search, category: category, area: area } })
        .then(function (res) {
          setProviders(res.data.providers);
        })
        .catch(function () {
          setProviders([]);
        })
        .then(function () {
          setLoading(false);
        });
    },
    [search, category, area]
  );

  return (
    <AppLayout title="Find a service" subtitle="Every provider here has been verified by an admin.">
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <input
          className="input"
          placeholder="Search services, e.g. AC repair"
          value={search}
          onChange={function (e) {
            setSearch(e.target.value);
          }}
        />
        <select
          className="input"
          value={category}
          onChange={function (e) {
            setCategory(e.target.value);
          }}
        >
          <option value="">All categories</option>
          {CATEGORIES.map(function (c) {
            return <option key={c}>{c}</option>;
          })}
        </select>
        <select
          className="input"
          value={area}
          onChange={function (e) {
            setArea(e.target.value);
          }}
        >
          <option value="">All areas</option>
          {AREAS.map(function (a) {
            return <option key={a}>{a}</option>;
          })}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : providers.length === 0 ? (
        <div className="card text-center text-slate-text">No providers match these filters. Try a different category or area.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {providers.map(function (p) {
            return <ServiceCard key={p._id} provider={p} />;
          })}
        </div>
      )}
    </AppLayout>
  );
}
