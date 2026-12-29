const Session = require("../models/Session");
const { hashToken } = require("../lib/security");

async function requireLogin(req, res, next) {
  const token = /^Bearer (\w+)$/.exec(req.headers.authorization ?? "")?.[1];
  const session =
    token &&
    (await Session.findOne({ token: hashToken(token), expires: { $gt: new Date() } }).populate({
      path: "user",
      populate: "employee",
    }));
  const user = session?.user;
  if (!user || user.employee?.status === "INACTIVE") {
    return res.status(401).json({ error: "Please sign in" });
  }
  req.user = user;
  req.session = session;
  next();
}

/** A temporary password was seen by somebody else, so it only opens the page to change it. */
function requireOwnPassword(req, res, next) {
  if (req.user.mustChange) return res.status(403).json({ error: "Choose your own password first" });
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== "ADMIN") return res.status(403).json({ error: "Only an admin can do this" });
  next();
}

module.exports = { requireLogin, requireOwnPassword, requireAdmin };
