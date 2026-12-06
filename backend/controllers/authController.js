const bcrypt = require("bcryptjs");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const ADMIN_CODE = process.env.ADMIN_INVITE_CODE || "SAHULAT-ADMIN-2026";

// Never send the password hash to the frontend
function cleanUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    area: user.area,
    role: user.role,
    walletBalance: user.walletBalance,
  };
}

function signup(req, res) {
  const { name, email, password, phone, area, role, inviteCode } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const chosenRole = role || "customer";

  if (["customer", "provider", "admin"].indexOf(chosenRole) === -1) {
    return res.status(400).json({ message: "Invalid role" });
  }

  // Admin sign-up works only with the invite code
  if (chosenRole === "admin" && inviteCode !== ADMIN_CODE) {
    return res.status(403).json({ message: "Invalid admin invite code" });
  }

  User.findOne({ email: String(email).toLowerCase() })
    .then(function (existing) {
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }

      return bcrypt
        .hash(password, 10)
        .then(function (hash) {
          return User.create({
            name: name,
            email: email,
            password: hash,
            phone: phone,
            area: area,
            role: chosenRole,
          });
        })
        .then(function (user) {
          res.status(201).json({ token: generateToken(user), user: cleanUser(user) });
        });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  User.findOne({ email: String(email).toLowerCase() })
    .then(function (user) {
      if (!user) {
        return res.status(401).json({ message: "Wrong email or password" });
      }

      return bcrypt.compare(password, user.password).then(function (match) {
        if (!match) {
          return res.status(401).json({ message: "Wrong email or password" });
        }
        res.json({ token: generateToken(user), user: cleanUser(user) });
      });
    })
    .catch(function (error) {
      res.status(500).json({ message: error.message });
    });
}

// Returns the currently logged-in user
function getMe(req, res) {
  res.json({ user: cleanUser(req.user) });
}

module.exports = { signup, login, getMe };
