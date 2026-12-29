const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true, index: true },
    kind: { type: String, enum: ["VACATION", "SICK", "UNPAID"], required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    days: { type: Number, required: true },
    reason: { type: String, trim: true, maxlength: 300, default: "" },
    status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
    answer: { type: String, trim: true, maxlength: 300, default: "" },
    decidedBy: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Leave", leaveSchema);
