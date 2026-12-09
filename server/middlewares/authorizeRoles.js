const User = require("../models/User");

// Role is read from the DB, not the token: tokens from /api/auth/login carry no role,
// and a stale token must not keep privileges after a role change.
const authorizeRoles = (...roles) => async (req, res, next) => {
  const user = await User.findById(req.user.userId).select("role companyId");
  if (!user || !roles.includes(user.role)) {
    return res.status(403).json({ status: "failed", message: "Not allowed to perform this action" });
  }
  req.user.role = user.role;
  req.user.companyId = user.companyId;
  next();
};

module.exports = authorizeRoles;
