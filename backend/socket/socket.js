const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: "http://localhost:5173" },
  });

  // Every socket must send a valid JWT, same as the REST API
  io.use(function (socket, next) {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if (!token) {
      return next(new Error("No token"));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return next(new Error("Invalid token"));
    }

    User.findById(decoded.id)
      .select("_id role name")
      .then(function (user) {
        if (!user) {
          return next(new Error("User not found"));
        }
        socket.user = user;
        next();
      })
      .catch(function () {
        next(new Error("Auth failed"));
      });
  });

  io.on("connection", function (socket) {
    // Each user has a private room, so events reach only that person
    socket.join("user:" + socket.user._id);
  });

  return io;
}

function emitToUser(io, userId, event, payload) {
  if (io) {
    io.to("user:" + userId).emit(event, payload);
  }
}

module.exports = { initSocket, emitToUser };
