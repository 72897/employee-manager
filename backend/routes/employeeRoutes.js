const express = require("express");
const router = express.Router();

const { requireAdmin } = require("../middleware/auth");

const {
  addEmployee,
  getEmployeeById,
  getActiveEmployees,
  getInactiveEmployees,
  restoreEmployee,
  updateEmployee,
  deleteEmployee
} = require("../controllers/employeeController");

router.get("/active", getActiveEmployees);

// Everything below shows or changes private data
router.use(requireAdmin);

router.post("/", addEmployee);

router.get("/inactive", getInactiveEmployees);

router.put("/:id/restore", restoreEmployee);

router.get("/:id", getEmployeeById);

router.put("/:id", updateEmployee);

router.delete("/:id", deleteEmployee);

module.exports = router;
