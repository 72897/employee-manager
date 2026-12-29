const Log = require("../models/Log");

const show = (value) =>
  value === undefined || value === null ? "" : value instanceof Date ? value.toISOString().slice(0, 10) : String(value);

/** Lists the fields that are really different. "50" and 50 are the same. */
const compare = (before, after, fields) =>
  fields
    .map((field) => ({ field, from: show(before[field]), to: show(after[field]) }))
    .filter(({ from, to }) => from !== to);

const record = (req, action, target, changes = []) =>
  Log.create({ by: `${req.user.name} (${req.user.email})`, action, target, changes });

module.exports = { compare, record };
