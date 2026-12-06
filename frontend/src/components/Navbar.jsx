import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";
import NotificationBell from "./NotificationBell.jsx";
import { homePath } from "../utils/format.js";

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-harbor font-display text-lg font-extrabold text-saffron">
        S
      </span>
      <span className="font-display text-xl font-extrabold tracking-tight">Sahulat</span>
    </span>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to={user ? homePath(user.role) : "/"}>
          <Logo />
        </Link>

        <div className="flex items-center gap-3">
          <Link to="/track" className="hidden text-sm font-semibold text-slate-text hover:text-ink sm:block">
            Track a booking
          </Link>
          {user ? (
            <>
              <NotificationBell />
              <div className="hidden items-center gap-2 sm:flex">
                <Avatar name={user.name} />
                <div className="leading-tight">
                  <p className="text-sm font-bold">{user.name}</p>
                  <p className="text-xs capitalize text-slate-text">{user.role}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="btn-ghost">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/signup" className="btn-primary">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
