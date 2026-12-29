const express = require("express");
const Log = require("../models/Log");

const router = express.Router();
const SIZE = 25;

// There is no route to change or delete an entry
router.get("/", async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const [entries, total] = await Promise.all([
    Log.find().sort({ at: -1, _id: -1 }).skip((page - 1) * SIZE).limit(SIZE),
    Log.countDocuments(),
  ]);
  res.json({ entries, page, pages: Math.max(1, Math.ceil(total / SIZE)) });
});

module.exports = router;
