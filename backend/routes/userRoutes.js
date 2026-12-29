const express = require("express");
const Employee = require("../models/Employee");
const Session = require("../models/Session");
const User = require("../models/User");
const { record } = require("../lib/log");
const { hashPassword, temporaryPassword } = require("../lib/security");

const router = express.Router();
const ROLES = ["ADMIN", "STAFF"];

router.get("/", async (req, res) => {
  res.json(await User.find().sort("name").populate("employee", "name status"));
});

router.post("/", async (req, res) => {
  const { role = "STAFF" } = req.body;
  if (!ROLES.includes(role)) return res.status(400).json({ error: "Unknown role" });
  const employee = await Employee.findById(String(req.body.employee));
  if (!employee || employee.status !== "ACTIVE") return res.status(404).json({ error: "Employee not found" });
  if (await User.exists({ employee: employee._id })) return res.status(409).json({ error: "This person already has a login" });
  const password = temporaryPassword();
  try {
    const user = await User.create({
      name: employee.name,
      email: employee.email,
      password: await hashPassword(password),
      role,
      employee: employee._id,
      mustChange: true,
    });
    await record(req, "Created a login", user.name, [{ field: "role", from: "", to: role }]);
    // The only time this password is shown
    res.status(201).json({ _id: user._id, password });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "This email already has a login" });
    throw error;
  }
});

// Nobody can remove their own admin rights, so at least one admin is always left
router.use("/:id", async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: "Login not found" });
  if (user._id.equals(req.user._id)) return res.status(400).json({ error: "You cannot do this to your own login" });
  req.target = user;
  next();
});

router.put("/:id", async (req, res) => {
  if (!ROLES.includes(req.body.role)) return res.status(400).json({ error: "Unknown role" });
  const from = req.target.role;
  if (from !== req.body.role) {
    req.target.role = req.body.role;
    await req.target.save();
    await record(req, "Changed a role", req.target.name, [{ field: "role", from, to: req.body.role }]);
  }
  res.json(req.target);
});

router.post("/:id/reset", async (req, res) => {
  const password = temporaryPassword();
  await User.updateOne({ _id: req.target._id }, { password: await hashPassword(password), mustChange: true });
  await Session.deleteMany({ user: req.target._id });
  await record(req, "Reset a password", req.target.name);
  res.json({ _id: req.target._id, password });
});

router.delete("/:id", async (req, res) => {
  await req.target.deleteOne();
  await Session.deleteMany({ user: req.target._id });
  await record(req, "Deleted a login", req.target.name);
  res.status(204).end();
});

module.exports = router;
