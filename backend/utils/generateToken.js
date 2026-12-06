const jwt = require("jsonwebtoken");

// Token holds only the user id and role, and expires in 7 days
function generateToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

module.exports = generateToken;
