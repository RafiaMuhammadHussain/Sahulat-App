import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Avatar from "../components/Avatar.jsx";
import StatusStepper from "../components/StatusStepper.jsx";
import Icon from "../components/Icons.jsx";
import { STATUS_STEPS } from "../utils/format.js";

const CATEGORY_CARDS = [
  { name: "Home Services", icon: "home", text: "Cleaning, AC repair, plumbing and electrical work at your door." },
  { name: "Health", icon: "heart", text: "Doctor home visits and lab sample collection in your area." },
  { name: "Bills", icon: "bill", text: "Hand over utility bills and get a receipt when they are paid." },
  { name: "Tutoring", icon: "book", text: "One-to-one tutors for school and college subjects." },
];

export default function Home() {
  // The demo card on the right moves through the booking steps by itself
  const [step, setStep] = useState(0);

  useEffect(function () {
    const timer = setInterval(function () {
      setStep(function (s) {
        return (s + 1) % STATUS_STEPS.length;
      });
    }, 2200);
    return function () {
      clearInterval(timer);
    };
  }, []);

  return (
    <div>
      <Navbar />

      <section className="bg-harbor text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">
              Home repairs, doctor visits, bills and tutors, tracked live from request to done.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-white/75">
              Sahulat connects households in Karachi with verified providers. Book in a minute, pay from your wallet and
              watch every step happen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn-saffron px-6 py-3 text-base">
                Create a free account
              </Link>
              <Link to="/track" className="btn border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10">
                Track a booking
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 text-ink shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name="Bilal Ahmed" size="h-12 w-12 text-base" />
                <div>
                  <p className="font-bold">AC Repair and Service</p>
                  <p className="text-sm text-slate-text">Bilal Ahmed, DHA</p>
                </div>
              </div>
              <span className="rounded-full bg-sea-soft px-3 py-1 text-xs font-bold text-harbor">SH-2026-0001</span>
            </div>
            <StatusStepper status={STATUS_STEPS[step]} />
            <p className="mt-5 rounded-lg bg-mist px-4 py-3 text-sm text-slate-text">
              Live status: <span className="font-bold text-ink">{STATUS_STEPS[step]}</span>. Customers and providers see
              every change instantly.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-3xl font-bold">Everything a household needs, in one place</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map(function (c) {
            return (
              <div key={c.name} className="card">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-sea-soft text-sea">
                  <Icon name={c.icon} />
                </span>
                <h3 className="mt-4 text-lg font-bold">{c.name}</h3>
                <p className="mt-1 text-sm text-slate-text">{c.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:grid-cols-3">
          <div>
            <h3 className="text-xl font-bold">1. Choose a verified provider</h3>
            <p className="mt-2 text-slate-text">Every provider uploads documents and is checked by an admin before customers see them.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold">2. Book and pay from your wallet</h3>
            <p className="mt-2 text-slate-text">A payment can never be charged twice, even if you tap the button again.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold">3. Follow the job live</h3>
            <p className="mt-2 text-slate-text">Get an instant alert at every step, then rate the provider when the job is done.</p>
          </div>
        </div>
      </section>

      <footer className="px-4 py-8 text-center text-sm text-slate-text">
        Sahulat | FemHack 2026 | Built with MongoDB, Express, React, Node.js and Socket.IO
      </footer>
    </div>
  );
}
