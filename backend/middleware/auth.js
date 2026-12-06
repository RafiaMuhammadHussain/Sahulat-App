const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Checks the token and attaches the logged-in user to req.user
function protect(req, res, next) {
  const header = req.headers.authorization;

  if (!header || header.indexOf("Bearer ") !== 0) {
    return res.status(401).json({ message: "Not logged in" });
  }

  const token = header.split(" ")[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  User.findById(decoded.id)
    .select("-password")
    .then(function (user) {
      if (!user) {
        return res.status(401).json({ message: "User no longer exists" });
      }
      req.user = user;
      next();
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

module.exports = protect;
