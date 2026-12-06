import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Icon from "./Icons.jsx";
import { money } from "../utils/format.js";

const LINKS = {
  customer: [
    { to: "/services", label: "Find a service", icon: "search" },
    { to: "/bookings", label: "My bookings", icon: "list" },
    { to: "/wallet", label: "Wallet", icon: "wallet" },
  ],
  provider: [
    { to: "/provider", label: "Overview", icon: "grid" },
    { to: "/provider/jobs", label: "My jobs", icon: "list" },
    { to: "/provider/apply", label: "Application", icon: "shield" },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: "grid" },
    { to: "/admin/applications", label: "Applications", icon: "shield" },
    { to: "/admin/bookings", label: "All bookings", icon: "list" },
  ],
};

export default function Sidebar() {
  const { user } = useAuth();
  const links = LINKS[user.role] || [];

  return (
    <aside className="border-b border-line bg-white md:min-h-[calc(100vh-4rem)] md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
        {links.map(function (link) {
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={function (state) {
                return (
                  "flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold " +
                  (state.isActive ? "bg-sea-soft text-harbor" : "text-slate-text hover:bg-mist")
                );
              }}
            >
              <Icon name={link.icon} className="h-5 w-5" />
              {link.label}
            </NavLink>
          );
        })}
      </nav>

      {user.role !== "admin" && (
        <div className="mx-3 mb-3 hidden rounded-xl bg-harbor p-4 text-white md:block">
          <p className="text-xs text-white/70">{user.role === "provider" ? "Earnings balance" : "Wallet balance"}</p>
          <p className="font-display text-2xl font-bold text-saffron">{money(user.walletBalance)}</p>
        </div>
      )}
    </aside>
  );
}
