const Booking = require("../models/Booking");
const User = require("../models/User");
const Provider = require("../models/Provider");

function toList(rows) {
  return rows.map(function (row) {
    return { label: row._id, count: row.count, revenue: row.revenue || 0 };
  });
}

const revenueField = { $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$price", 0] } };

function getStats(req, res) {
  Promise.all([
    Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Booking.aggregate([{ $group: { _id: "$category", count: { $sum: 1 }, revenue: revenueField } }]),
    Booking.aggregate([{ $group: { _id: "$area", count: { $sum: 1 }, revenue: revenueField } }]),
    Booking.aggregate([
      { $match: { paymentStatus: "Paid" } },
      { $group: { _id: null, total: { $sum: "$price" } } },
    ]),
    Booking.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Provider.countDocuments({ status: "verified" }),
    Provider.countDocuments({ status: "pending" }),
  ])
    .then(function (r) {
      res.json({
        totals: {
          bookings: r[4],
          customers: r[5],
          providers: r[6],
          pendingApplications: r[7],
          revenue: r[3].length ? r[3][0].total : 0,
        },
        byStatus: toList(r[0]),
        byCategory: toList(r[1]),
        byArea: toList(r[2]),
      });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

module.exports = { getStats };
