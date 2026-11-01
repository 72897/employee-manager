const express = require("express");
const router = express.Router();

const {
  addEmployee,
  getEmployeeById,
  getActiveEmployees,
  getInactiveEmployees,
  restoreEmployee,
  updateEmployee,
  deleteEmployee
} = require("../controllers/employeeController");

router.post("/", addEmployee);

router.get("/active", getActiveEmployees);

router.get("/inactive", getInactiveEmployees);

router.put("/:id/restore", restoreEmployee);

router.get("/:id", getEmployeeById);

router.put("/:id", updateEmployee);

router.delete("/:id", deleteEmployee);

module.exports = router;
