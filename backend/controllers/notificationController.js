const Notification = require("../models/Notification");
const { emitToUser } = require("../socket/socket");

// Saves a notification in MongoDB and pushes it live through Socket.IO
function createNotification(io, userId, title, message, bookingId) {
  return Notification.create({
    user: userId,
    title: title,
    message: message,
    booking: bookingId || undefined,
  })
    .then(function (notification) {
      emitToUser(io, userId, "notification:new", notification);
      return notification;
    })
    .catch(function (error) {
      console.log("Notification error:", error.message);
    });
}

function getNotifications(req, res) {
  Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ])
    .then(function (results) {
      res.json({ notifications: results[0], unreadCount: results[1] });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function markRead(req, res) {
  Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true }
  )
    .then(function (notification) {
      if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.json({ notification: notification });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function markAllRead(req, res) {
  Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true })
    .then(function () {
      res.json({ message: "All notifications marked as read" });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

module.exports = { createNotification, getNotifications, markRead, markAllRead };
