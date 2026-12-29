const Employee = require("../models/Employee");
const Session = require("../models/Session");
const User = require("../models/User");
const { compare, record } = require("../lib/log");

const FIELDS = ["name", "email", "position", "department", "salary", "joinedOn"];
// The status has its own routes, and nobody may set an id
const readBody = (body) => Object.fromEntries(FIELDS.filter((field) => field in body).map((field) => [field, body[field]]));

const notFound = (res) => res.status(404).json({ message: "Employee not found", error: "Employee not found" });

exports.addEmployee = async (req, res) => {
  const employee = await Employee.create(readBody(req.body));
  await record(req, "Added an employee", employee.name);
  res.status(201).json(employee);
};

exports.getEmployeeById = async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return notFound(res);
  res.json(employee);
};

// Salaries are private: staff only get what belongs in a phone list
exports.getActiveEmployees = async (req, res) => {
  const fields = req.user.role === "ADMIN" ? "" : "name email department position";
  res.json(await Employee.find({ status: "ACTIVE" }).select(fields));
};

exports.getInactiveEmployees = async (req, res) => {
  res.json(await Employee.find({ status: "INACTIVE" }));
};

exports.restoreEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, { status: "ACTIVE" }, { returnDocument: "after" });
  if (!employee) return notFound(res);
  await record(req, "Restored an employee", employee.name);
  res.json(employee);
};

exports.updateEmployee = async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return notFound(res);
  const before = employee.toObject();
  employee.set(readBody(req.body));
  await employee.validate();
  const changes = compare(before, employee, FIELDS);
  if (changes.some(({ field }) => field === "email" || field === "name")) {
    if (await User.exists({ email: employee.email, employee: { $ne: employee._id } })) {
      return res.status(400).json({ error: "Email already exists" });
    }
  }
  await employee.save();
  // The login keeps the same name and email as the person
  await User.updateOne({ employee: employee._id }, { name: employee.name, email: employee.email });
  if (changes.length) await record(req, "Changed an employee", employee.name, changes);
  res.json(employee);
};

exports.deleteEmployee = async (req, res) => {
  if (req.user.employee?._id.equals(req.params.id)) {
    return res.status(400).json({ error: "You cannot remove yourself" });
  }
  const employee = await Employee.findByIdAndUpdate(req.params.id, { status: "INACTIVE" }, { returnDocument: "after" });
  if (!employee) return notFound(res);
  const user = await User.findOne({ employee: employee._id });
  if (user) await Session.deleteMany({ user: user._id });
  await record(req, "Removed an employee", employee.name);
  res.json({ message: "Employee marked as INACTIVE" });
};
