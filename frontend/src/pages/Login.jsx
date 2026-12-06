import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import Navbar from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { errorText } from "../api/axios.js";
import { homePath } from "../utils/format.js";

const DEMOS = [
  { label: "Customer", email: "customer@sahulat.com", password: "customer123" },
  { label: "Provider", email: "provider2@sahulat.com", password: "provider123" },
  { label: "Admin", email: "admin@sahulat.com", password: "admin123" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, setValue, formState } = useForm();

  function onSubmit(data) {
    setError("");
    setBusy(true);
    login(data.email, data.password)
      .then(function (user) {
        navigate(homePath(user.role));
      })
      .catch(function (err) {
        setError(errorText(err));
        setBusy(false);
      });
  }

  return (
    <div>
      <Navbar />
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="card">
          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="mt-1 text-slate-text">Log in to book, manage jobs or run the marketplace.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" {...register("email", { required: "Email is required" })} />
              {formState.errors.email && <p className="err">{formState.errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input" {...register("password", { required: "Password is required" })} />
              {formState.errors.password && <p className="err">{formState.errors.password.message}</p>}
            </div>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-coral">{error}</p>}
            <button className="btn-primary w-full" disabled={busy}>
              {busy ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="mt-6 border-t border-line pt-4">
            <p className="text-sm font-semibold">Demo accounts</p>
            <div className="mt-2 flex gap-2">
              {DEMOS.map(function (d) {
                return (
                  <button
                    key={d.label}
                    type="button"
                    className="btn-ghost flex-1"
                    onClick={function () {
                      setValue("email", d.email);
                      setValue("password", d.password);
                    }}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-text">
            New to Sahulat?{" "}
            <Link to="/signup" className="font-semibold text-sea">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
