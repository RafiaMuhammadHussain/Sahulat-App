export const CATEGORIES = ["Home Services", "Health", "Bills", "Tutoring"];

export const AREAS = [
  "Gulshan-e-Iqbal",
  "DHA",
  "Clifton",
  "North Nazimabad",
  "Saddar",
  "Gulistan-e-Johar",
];

export const STATUS_STEPS = ["Requested", "Accepted", "On the way", "In Progress", "Completed"];

// What a provider can move a booking to next
export const NEXT_STATUS = {
  Requested: "Accepted",
  Accepted: "On the way",
  "On the way": "In Progress",
  "In Progress": "Completed",
};

export function money(amount) {
  return "Rs. " + Number(amount || 0).toLocaleString("en-PK");
}

export function dateTime(value) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function initials(name) {
  const parts = String(name || "?").trim().split(" ");
  const first = parts[0] ? parts[0][0] : "?";
  const second = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + second).toUpperCase();
}

// One unique key per payment attempt, reused on retry (idempotency)
export function newKey() {
  return "pay-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
}

export function homePath(role) {
  if (role === "admin") return "/admin";
  if (role === "provider") return "/provider";
  return "/services";
}
