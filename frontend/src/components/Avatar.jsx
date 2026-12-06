import { initials } from "../utils/format.js";

// Gradient avatars built from initials, no external images needed
const GRADIENTS = [
  "from-teal-600 to-emerald-400",
  "from-amber-500 to-orange-400",
  "from-sky-600 to-cyan-400",
  "from-rose-500 to-orange-300",
  "from-indigo-600 to-sky-400",
  "from-lime-600 to-teal-400",
];

function pick(name) {
  let total = 0;
  const text = String(name || "?");
  for (let i = 0; i < text.length; i++) {
    total += text.charCodeAt(i);
  }
  return GRADIENTS[total % GRADIENTS.length];
}

export default function Avatar({ name, size }) {
  const box = size || "h-10 w-10 text-sm";
  return (
    <span
      className={
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold text-white " +
        box +
        " " +
        pick(name)
      }
      title={name}
    >
      {initials(name)}
    </span>
  );
}
