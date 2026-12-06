// Usage: allowRoles("admin") or allowRoles("provider", "admin")
function allowRoles() {
  const roles = Array.prototype.slice.call(arguments);

  return function (req, res, next) {
    if (roles.indexOf(req.user.role) === -1) {
      return res.status(403).json({ message: "You are not allowed to do this" });
    }
    next();
  };
}

module.exports = allowRoles;
