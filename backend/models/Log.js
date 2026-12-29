const mongoose = require("mongoose");

// Names are copied, so an entry stays readable when the person or the login is gone
const logSchema = new mongoose.Schema({
  at: { type: Date, default: Date.now, index: true },
  by: { type: String, required: true },
  action: { type: String, required: true },
  target: { type: String, required: true },
  changes: [{ _id: false, field: String, from: String, to: String }],
});

module.exports = mongoose.model("Log", logSchema);
