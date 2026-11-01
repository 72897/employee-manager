import { motion } from "framer-motion";
import { useState } from "react";
import API from "../services/api";
import toast from "react-hot-toast";

export default function EditEmployeeModal({ close, employee, refresh }) {

  const [form, setForm] = useState({
    name: employee.name,
    department: employee.department,
    position: employee.position || "",
    salary: employee.salary
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const updateHandler = async (e) => {
    e.preventDefault();

    try {
      await API.put(`/${employee._id}`, form);
      toast.success("Employee Updated");
      refresh();
      close();
    } catch (error) {
      toast.error(error.response?.data?.error || "Update Failed");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/60 flex justify-center items-center"
    >

      <motion.form
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        onSubmit={updateHandler}
        className="bg-slate-900 p-6 rounded-xl w-96 max-w-[92vw] space-y-3"
      >

        <h2 className="text-white text-xl font-bold">
          Edit Employee
        </h2>

        <input
          name="name"
          required
          value={form.name}
          onChange={handleChange}
          className="input"
        />

        <input
          name="department"
          required
          value={form.department}
          onChange={handleChange}
          className="input"
        />

        <input
          name="position"
          placeholder="Position (optional)"
          value={form.position}
          onChange={handleChange}
          className="input"
        />

        <input
          name="salary"
          type="number"
          min="0"
          required
          value={form.salary}
          onChange={handleChange}
          className="input"
        />

        <div className="flex gap-2">
          <button className="btn-primary">Update</button>
          <button type="button" onClick={close} className="btn-secondary">
            Cancel
          </button>
        </div>

      </motion.form>

    </motion.div>
  );
}
