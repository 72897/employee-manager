const express = require("express");
const Leave = require("../models/Leave");
const { requireAdmin } = require("../middleware/auth");
const { leaveProblem, workDays } = require("../lib/leave");
const { record } = require("../lib/log");

const allowance = () => Number(process.env.LEAVE_DAYS) || 20;

/** Vacation days of one year. Waiting requests count too, so nobody can ask for more than is left. */
async function usedDays(employee, year, statuses) {
  const list = await Leave.find({ employee, kind: "VACATION", status: { $in: statuses }, from: new RegExp(`^${year}-`) });
  return list.reduce((sum, leave) => sum + leave.days, 0);
}

const router = express.Router();

router.get("/", async (req, res) => {
  const admin = req.user.role === "ADMIN";
  const own = req.user.employee?._id;
  const filter = admin ? {} : { employee: own ?? null };
  const leaves = await Leave.find(filter).sort({ from: -1 }).limit(500).populate("employee", "name department");
  const year = new Date().getFullYear();
  const balance = own && { year, allowance: allowance(), used: await usedDays(own, year, ["PENDING", "APPROVED"]) };
  res.json({ leaves, balance: balance ?? null });
});

router.post("/", async (req, res) => {
  const employee = req.user.employee;
  if (!employee) return res.status(400).json({ error: "Your login does not belong to an employee" });
  const { from, to, kind, reason } = req.body;
  const problem = leaveProblem(from, to);
  if (problem) return res.status(400).json({ error: problem });

  const open = { employee: employee._id, status: { $in: ["PENDING", "APPROVED"] } };
  if (await Leave.exists({ ...open, from: { $lte: to }, to: { $gte: from } })) {
    return res.status(409).json({ error: "You already have a request for some of these days" });
  }
  const days = workDays(from, to);
  if (kind === "VACATION") {
    const left = allowance() - (await usedDays(employee._id, from.slice(0, 4), open.status.$in));
    if (days > left) return res.status(400).json({ error: `This needs ${days} days, but only ${left} are left` });
  }
  res.status(201).json(await Leave.create({ employee: employee._id, from, to, kind, reason, days }));
});

router.delete("/:id", async (req, res) => {
  const { deletedCount } = await Leave.deleteOne({
    _id: req.params.id,
    employee: req.user.employee?._id ?? null,
    status: "PENDING",
  });
  if (!deletedCount) return res.status(404).json({ error: "Only your own waiting requests can be taken back" });
  res.status(204).end();
});

router.put("/:id", requireAdmin, async (req, res) => {
  const { status, answer = "" } = req.body;
  if (!["APPROVED", "REJECTED"].includes(status)) return res.status(400).json({ error: "Approve or reject the request" });
  const waiting = await Leave.findById(req.params.id);
  if (!waiting) return res.status(404).json({ error: "Request not found" });
  if (req.user.employee?._id.equals(waiting.employee)) {
    return res.status(403).json({ error: "Somebody else has to decide about your own request" });
  }
  // The status is part of the search, so two admins cannot both decide
  const leave = await Leave.findOneAndUpdate(
    { _id: waiting._id, status: "PENDING" },
    { status, answer: String(answer), decidedBy: req.user.name },
    { returnDocument: "after", runValidators: true }
  ).populate("employee", "name department");
  if (!leave) return res.status(409).json({ error: "This request was already decided" });
  await record(req, status === "APPROVED" ? "Approved leave" : "Rejected leave", leave.employee?.name ?? "Unknown", [
    { field: "days", from: "", to: `${leave.from} to ${leave.to}` },
  ]);
  res.json(leave);
});

module.exports = router;
