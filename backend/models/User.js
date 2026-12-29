const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Email is not valid"],
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["ADMIN", "STAFF"], default: "STAFF" },
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" },
    mustChange: { type: Boolean, default: false },
    // Only one document can have it, so two people cannot both set up the first account
    first: { type: Boolean, unique: true, sparse: true, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
