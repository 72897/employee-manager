const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, "Email is not valid"]
  },

  position: {
    type: String,
    trim: true,
    default: ""
  },

  joinedOn: {
    type: Date,
    default: Date.now
  },

  department: {
    type: String,
    required: true
  },

  salary: {
    type: Number,
    required: true,
    min: [0, "Salary cannot be negative"]
  },

  status: {
    type: String,
    enum: ["ACTIVE", "INACTIVE"],
    default: "ACTIVE"
  }
});

module.exports = mongoose.model("Employee", employeeSchema);
