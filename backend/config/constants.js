// Allowed status changes: current status -> next statuses
const STATUS_FLOW = {
  Requested: ["Accepted", "Cancelled"],
  Accepted: ["On the way", "Cancelled"],
  "On the way": ["In Progress"],
  "In Progress": ["Completed"],
  Completed: [],
  Cancelled: [],
};

const CATEGORIES = ["Home Services", "Health", "Bills", "Tutoring"];

const AREAS = [
  "Gulshan-e-Iqbal",
  "DHA",
  "Clifton",
  "North Nazimabad",
  "Saddar",
  "Gulistan-e-Johar",
];

module.exports = { STATUS_FLOW, CATEGORIES, AREAS };
