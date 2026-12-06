import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";

export default function NotFound() {
  return (
    <div>
      <Navbar />
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="font-display text-7xl font-extrabold text-sea">404</p>
        <h1 className="mt-2 text-2xl font-bold">This page does not exist</h1>
        <p className="mt-2 text-slate-text">Check the address, or go back to the home page.</p>
        <Link to="/" className="btn-primary mt-6">
          Go to home
        </Link>
      </div>
    </div>
  );
}
