import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import AppLayout from "../../components/AppLayout.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Loader from "../../components/Loader.jsx";
import api, { errorText, SERVER_URL } from "../../api/axios.js";
import { AREAS, CATEGORIES, money } from "../../utils/format.js";

export default function Apply() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState } = useForm();

  function load() {
    api
      .get("/providers/me")
      .then(function (res) {
        setProfile(res.data.provider);
      })
      .then(function () {
        setLoading(false);
      });
  }

  useEffect(function () {
    load();
  }, []);

  function onSubmit(data) {
    setError("");
    if (!data.documents || data.documents.length === 0) {
      setError("Upload at least one document");
      return;
    }
    // Files must be sent as FormData
    const form = new FormData();
    form.append("category", data.category);
    form.append("serviceTitle", data.serviceTitle);
    form.append("description", data.description || "");
    form.append("price", data.price);
    form.append("area", data.area);
    for (let i = 0; i < data.documents.length; i++) {
      form.append("documents", data.documents[i]);
    }

    setBusy(true);
    api
      .post("/providers/apply", form)
      .then(function () {
        setLoading(true);
        load();
      })
      .catch(function (err) {
        setError(errorText(err));
      })
      .then(function () {
        setBusy(false);
      });
  }

  if (loading) {
    return (
      <AppLayout title="Provider application">
        <Loader />
      </AppLayout>
    );
  }

  // Already applied and not rejected: show the status
  if (profile && profile.status !== "rejected") {
    return (
      <AppLayout title="Provider application" subtitle="Your application has been submitted.">
        <div className="card max-w-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">{profile.serviceTitle}</h3>
            <StatusBadge status={profile.status} />
          </div>
          <p className="text-sm text-slate-text">
            {profile.category} in {profile.area} for {money(profile.price)}
          </p>
          {profile.status === "pending" && (
            <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              An admin is reviewing your documents. You will get a notification as soon as a decision is made.
            </p>
          )}
          {profile.status === "verified" && (
            <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              You are verified. Customers can see your Verified badge and book you.
            </p>
          )}
          <div>
            <p className="text-sm font-semibold">Uploaded documents</p>
            <ul className="mt-1 text-sm">
              {profile.documents.length === 0 && <li className="text-slate-text">No documents on file.</li>}
              {profile.documents.map(function (d) {
                return (
                  <li key={d}>
                    <a className="text-sea underline" href={SERVER_URL + d} target="_blank" rel="noreferrer">
                      {d.split("/").pop()}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Provider application" subtitle="Tell customers what you offer and upload your documents for verification.">
      {profile && profile.status === "rejected" && (
        <p className="mb-4 max-w-2xl rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          Your last application was rejected. Reason: {profile.rejectionReason}. You can fix it and apply again.
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="card max-w-2xl space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Category</label>
            <select className="input" {...register("category", { required: "Choose a category" })}>
              <option value="">Select category</option>
              {CATEGORIES.map(function (c) {
                return <option key={c}>{c}</option>;
              })}
            </select>
            {formState.errors.category && <p className="err">{formState.errors.category.message}</p>}
          </div>
          <div>
            <label className="label">Service area</label>
            <select className="input" {...register("area", { required: "Choose an area" })}>
              <option value="">Select area</option>
              {AREAS.map(function (a) {
                return <option key={a}>{a}</option>;
              })}
            </select>
            {formState.errors.area && <p className="err">{formState.errors.area.message}</p>}
          </div>
        </div>
        <div>
          <label className="label">Service title</label>
          <input className="input" placeholder="e.g. AC Repair and Service" {...register("serviceTitle", { required: "Service title is required" })} />
          {formState.errors.serviceTitle && <p className="err">{formState.errors.serviceTitle.message}</p>}
        </div>
        <div>
          <label className="label">Price per booking (Rs.)</label>
          <input type="number" className="input" {...register("price", { required: "Price is required", min: { value: 1, message: "Price must be more than 0" } })} />
          {formState.errors.price && <p className="err">{formState.errors.price.message}</p>}
        </div>
        <div>
          <label className="label">Description</label>
          <textarea rows="3" className="input" {...register("description")} />
        </div>
        <div>
          <label className="label">Documents (CNIC, certificates). PDF, JPG or PNG, up to 5 files</label>
          <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="input" {...register("documents")} />
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-coral">{error}</p>}
        <button className="btn-primary" disabled={busy}>
          {busy ? "Submitting..." : "Submit application"}
        </button>
      </form>
    </AppLayout>
  );
}
