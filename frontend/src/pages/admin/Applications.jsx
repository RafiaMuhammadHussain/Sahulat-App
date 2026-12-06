import { useEffect, useState } from "react";
import AppLayout from "../../components/AppLayout.jsx";
import Avatar from "../../components/Avatar.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Loader from "../../components/Loader.jsx";
import api, { errorText, SERVER_URL } from "../../api/axios.js";
import { money } from "../../utils/format.js";

const TABS = ["pending", "verified", "rejected", ""];

export default function Applications() {
  const [tab, setTab] = useState("pending");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rejectingId, setRejectingId] = useState("");
  const [reason, setReason] = useState("");

  function load() {
    setLoading(true);
    api
      .get("/providers/admin/all", { params: { status: tab } })
      .then(function (res) {
        setList(res.data.providers);
      })
      .then(function () {
        setLoading(false);
      });
  }

  useEffect(
    function () {
      load();
    },
    [tab]
  );

  function verify(id) {
    setError("");
    api
      .patch("/providers/" + id + "/verify")
      .then(load)
      .catch(function (err) {
        setError(errorText(err));
      });
  }

  function reject(id) {
    setError("");
    api
      .patch("/providers/" + id + "/reject", { reason: reason })
      .then(function () {
        setRejectingId("");
        setReason("");
        load();
      })
      .catch(function (err) {
        setError(errorText(err));
      });
  }

  return (
    <AppLayout title="Provider applications" subtitle="Check the documents, then verify or reject.">
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map(function (t) {
          return (
            <button
              key={t || "all"}
              onClick={function () {
                setTab(t);
              }}
              className={"rounded-full border px-3 py-1.5 text-sm font-semibold capitalize " + (tab === t ? "border-sea bg-sea text-white" : "border-line bg-white")}
            >
              {t || "All"}
            </button>
          );
        })}
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-coral">{error}</p>}

      {loading ? (
        <Loader />
      ) : list.length === 0 ? (
        <div className="card text-center text-slate-text">No applications in this list.</div>
      ) : (
        <div className="space-y-4">
          {list.map(function (p) {
            return (
              <div key={p._id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={p.user ? p.user.name : "?"} size="h-12 w-12 text-base" />
                    <div>
                      <p className="font-bold">{p.user ? p.user.name : "Unknown"}</p>
                      <p className="text-sm text-slate-text">
                        {p.user ? p.user.email : ""} {p.user && p.user.phone ? "| " + p.user.phone : ""}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={p.status} />
                </div>

                <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-slate-text">Service: </span>
                    <span className="font-semibold">{p.serviceTitle}</span>
                  </p>
                  <p>
                    <span className="text-slate-text">Category: </span>
                    <span className="font-semibold">{p.category}</span>
                  </p>
                  <p>
                    <span className="text-slate-text">Area: </span>
                    <span className="font-semibold">{p.area}</span>
                  </p>
                  <p>
                    <span className="text-slate-text">Price: </span>
                    <span className="font-semibold">{money(p.price)}</span>
                  </p>
                </div>
                {p.description && <p className="mt-2 text-sm text-slate-text">{p.description}</p>}

                <div className="mt-3 text-sm">
                  <span className="text-slate-text">Documents: </span>
                  {p.documents.length === 0 && <span>none</span>}
                  {p.documents.map(function (d, i) {
                    return (
                      <a key={d} className="mr-3 text-sea underline" href={SERVER_URL + d} target="_blank" rel="noreferrer">
                        File {i + 1}
                      </a>
                    );
                  })}
                </div>
                {p.status === "rejected" && <p className="mt-2 text-sm text-coral">Reason: {p.rejectionReason}</p>}

                {p.status !== "verified" && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      className="btn-primary"
                      onClick={function () {
                        verify(p._id);
                      }}
                    >
                      Verify provider
                    </button>
                    {p.status === "pending" && rejectingId !== p._id && (
                      <button
                        className="btn-ghost"
                        onClick={function () {
                          setRejectingId(p._id);
                        }}
                      >
                        Reject
                      </button>
                    )}
                  </div>
                )}

                {rejectingId === p._id && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      className="input max-w-md"
                      placeholder="Reason for rejection"
                      value={reason}
                      onChange={function (e) {
                        setReason(e.target.value);
                      }}
                    />
                    <button
                      className="btn-danger"
                      onClick={function () {
                        reject(p._id);
                      }}
                    >
                      Confirm reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
