import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

// Wraps every logged-in page: top bar, side menu, content area
export default function AppLayout({ title, subtitle, action, children }) {
  return (
    <div>
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 p-4 md:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold">{title}</h1>
              {subtitle && <p className="mt-1 text-slate-text">{subtitle}</p>}
            </div>
            {action}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
