const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  // MongoDB removes expired sessions on its own
  expires: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
});

module.exports = mongoose.model("Session", sessionSchema);
