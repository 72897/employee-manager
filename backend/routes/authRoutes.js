const express = require("express");
const Session = require("../models/Session");
const User = require("../models/User");
const { requireLogin } = require("../middleware/auth");
const security = require("../lib/security");

const DAY = 86_400_000;
// A query must never receive an object such as { "$ne": null } instead of a text
const text = (value) => (typeof value === "string" ? value : "");

const show = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  mustChange: user.mustChange,
  employee: user.employee ?? null,
});

async function startSession(user) {
  const token = security.newToken();
  await Session.create({ token: security.hashToken(token), user: user._id, expires: new Date(Date.now() + 7 * DAY) });
  return { token, user: show(user) };
}

module.exports = function authRoutes() {
  const router = express.Router();
  const limiter = security.createLimiter();

  router.get("/setup", async (req, res) => {
    res.json({ needed: !(await User.exists({})) });
  });

  router.post("/setup", async (req, res) => {
    if (await User.exists({})) return res.status(409).json({ error: "The first account already exists" });
    const problem = security.passwordProblem(req.body.password);
    if (problem) return res.status(400).json({ error: problem });
    try {
      const user = await User.create({
        name: text(req.body.name),
        email: text(req.body.email),
        password: await security.hashPassword(req.body.password),
        role: "ADMIN",
        first: true,
      });
      res.status(201).json(await startSession(user));
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ error: "The first account already exists" });
      throw error;
    }
  });

  router.post("/login", async (req, res) => {
    const email = text(req.body.email).trim().toLowerCase();
    const key = `${req.ip} ${email}`;
    if (limiter.blocked(key)) return res.status(429).json({ error: "Too many tries. Wait 15 minutes." });
    const user = await User.findOne({ email }).select("+password").populate("employee");
    const right = await security.checkPassword(text(req.body.password).slice(0, 200), user?.password);
    if (!user || !right || user.employee?.status === "INACTIVE") {
      limiter.fail(key);
      return res.status(401).json({ error: "Email or password is wrong" });
    }
    limiter.clear(key);
    res.json(await startSession(user));
  });

  router.get("/me", requireLogin, (req, res) => res.json(show(req.user)));

  router.post("/logout", requireLogin, async (req, res) => {
    await req.session.deleteOne();
    res.status(204).end();
  });

  router.put("/password", requireLogin, async (req, res) => {
    const { password } = await User.findById(req.user._id).select("+password");
    if (!(await security.checkPassword(text(req.body.current).slice(0, 200), password))) {
      return res.status(400).json({ error: "The current password is wrong" });
    }
    const problem = security.passwordProblem(req.body.next);
    if (problem) return res.status(400).json({ error: problem });
    if (req.body.next === req.body.current) return res.status(400).json({ error: "Choose a new password" });
    await User.updateOne({ _id: req.user._id }, { password: await security.hashPassword(req.body.next), mustChange: false });
    // Whoever knew the old password is signed out everywhere else
    await Session.deleteMany({ user: req.user._id, _id: { $ne: req.session._id } });
    res.status(204).end();
  });

  return router;
};
