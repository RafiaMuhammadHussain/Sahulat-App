import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import AppLayout from "../../components/AppLayout.jsx";
import Avatar from "../../components/Avatar.jsx";
import Loader from "../../components/Loader.jsx";
import api, { errorText } from "../../api/axios.js";
import { money } from "../../utils/format.js";

export default function BookService() {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState } = useForm();

  useEffect(
    function () {
      api
        .get("/providers/" + providerId)
        .then(function (res) {
          setProvider(res.data.provider);
        })
        .catch(function (err) {
          setError(errorText(err));
        });
      api.get("/reviews/provider/" + providerId).then(function (res) {
        setReviews(res.data.reviews);
      });
    },
    [providerId]
  );

  function onSubmit(data) {
    setError("");
    setBusy(true);
    api
      .post("/bookings", {
        providerId: providerId,
        address: data.address,
        scheduledFor: data.scheduledFor,
        notes: data.notes,
      })
      .then(function (res) {
        navigate("/bookings/" + res.data.booking._id);
      })
      .catch(function (err) {
        setError(errorText(err));
        setBusy(false);
      });
  }

  if (!provider) {
    return (
      <AppLayout title="Book a service">
        {error ? <p className="rounded-lg bg-red-50 px-4 py-3 text-coral">{error}</p> : <Loader />}
      </AppLayout>
    );
  }

  const name = provider.user ? provider.user.name : "Provider";

  return (
    <AppLayout title={provider.serviceTitle} subtitle={"with " + name + " in " + provider.area}>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <div className="card">
            <div className="flex items-center gap-3">
              <Avatar name={name} size="h-14 w-14 text-lg" />
              <div>
                <p className="font-bold">{name}</p>
                <p className="text-sm text-slate-text">Trust score {provider.trustScore}/100</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-text">{provider.description}</p>
            <div className="mt-4 flex justify-between border-t border-line pt-4 text-sm">
              <span>Price</span>
              <span className="font-display text-xl font-bold">{money(provider.price)}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm text-slate-text">
              <span>Rating</span>
              <span>
                {provider.ratingAverage || "New"} from {provider.ratingCount} reviews
              </span>
            </div>
            <div className="mt-2 flex justify-between text-sm text-slate-text">
              <span>Completed jobs</span>
              <span>{provider.completedJobs}</span>
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold">Recent reviews</h3>
            {reviews.length === 0 && <p className="mt-2 text-sm text-slate-text">No written reviews yet.</p>}
            {reviews.map(function (r) {
              return (
                <div key={r._id} className="mt-3 border-t border-line pt-3 text-sm">
                  <p className="font-semibold">
                    {r.customer ? r.customer.name : "Customer"} rated {r.rating}/5
                  </p>
                  {r.reviewText && <p className="text-slate-text">{r.reviewText}</p>}
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 lg:col-span-3">
          <h3 className="text-xl font-bold">Booking details</h3>
          <div>
            <label className="label">Full address</label>
            <input className="input" placeholder="House 12, Street 4, Block 7" {...register("address", { required: "Address is required" })} />
            {formState.errors.address && <p className="err">{formState.errors.address.message}</p>}
          </div>
          <div>
            <label className="label">Date and time</label>
            <input type="datetime-local" className="input" {...register("scheduledFor", { required: "Choose a date and time" })} />
            {formState.errors.scheduledFor && <p className="err">{formState.errors.scheduledFor.message}</p>}
          </div>
          <div>
            <label className="label">Notes for the provider (optional)</label>
            <textarea rows="3" className="input" {...register("notes")} />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-coral">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Sending request..." : "Request booking"}
          </button>
          <p className="text-xs text-slate-text">You pay from your wallet after the booking is created.</p>
        </form>
      </div>
    </AppLayout>
  );
}
