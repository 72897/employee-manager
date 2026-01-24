const Employee = require("../models/Employee");


exports.addEmployee = async (req, res) => {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
  } catch (error) {
    res.status(400).json({ error: "Email must be unique" });
  }
};


exports.getEmployeeById = async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }

  res.json(employee);
};


exports.getActiveEmployees = async (req, res) => {
  const employees = await Employee.find({ status: "ACTIVE" });
  res.json(employees);
};


exports.updateEmployee = async (req, res) => {
  const updated = await Employee.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json(updated);
};


exports.deleteEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(
    req.params.id,
    { status: "INACTIVE" },
    { new: true }
  );

  res.json({ message: "Employee marked as INACTIVE" });
};
