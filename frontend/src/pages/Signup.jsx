import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import Navbar from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { errorText } from "../api/axios.js";
import { AREAS, homePath } from "../utils/format.js";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, watch, formState } = useForm({ defaultValues: { role: "customer" } });
  const role = watch("role");

  function onSubmit(data) {
    setError("");
    setBusy(true);
    signup(data)
      .then(function (user) {
        // New providers go straight to their application form
        navigate(user.role === "provider" ? "/provider/apply" : homePath(user.role));
      })
      .catch(function (err) {
        setError(errorText(err));
        setBusy(false);
      });
  }

  return (
    <div>
      <Navbar />
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="card">
          <h1 className="text-3xl font-bold">Create your account</h1>
          <p className="mt-1 text-slate-text">It takes less than a minute.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="label">I want to</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "customer", text: "Book services" },
                  { value: "provider", text: "Offer services" },
                  { value: "admin", text: "Run the platform" },
                ].map(function (opt) {
                  return (
                    <label
                      key={opt.value}
                      className={"cursor-pointer rounded-lg border px-2 py-3 text-center text-sm font-semibold " + (role === opt.value ? "border-sea bg-sea-soft text-harbor" : "border-line")}
                    >
                      <input type="radio" value={opt.value} className="sr-only" {...register("role")} />
                      {opt.text}
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="label">Full name</label>
              <input className="input" {...register("name", { required: "Name is required" })} />
              {formState.errors.name && <p className="err">{formState.errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" {...register("email", { required: "Email is required" })} />
              {formState.errors.email && <p className="err">{formState.errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                {...register("password", { required: "Password is required", minLength: { value: 6, message: "Use at least 6 characters" } })}
              />
              {formState.errors.password && <p className="err">{formState.errors.password.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Phone</label>
                <input className="input" placeholder="03001234567" {...register("phone")} />
              </div>
              <div>
                <label className="label">Area</label>
                <select className="input" {...register("area")}>
                  <option value="">Select area</option>
                  {AREAS.map(function (a) {
                    return <option key={a}>{a}</option>;
                  })}
                </select>
              </div>
            </div>

            {role === "admin" && (
              <div>
                <label className="label">Admin invite code</label>
                <input className="input" {...register("inviteCode", { required: "Invite code is required for admins" })} />
                {formState.errors.inviteCode && <p className="err">{formState.errors.inviteCode.message}</p>}
              </div>
            )}

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-coral">{error}</p>}
            <button className="btn-primary w-full" disabled={busy}>
              {busy ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-text">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-sea">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
