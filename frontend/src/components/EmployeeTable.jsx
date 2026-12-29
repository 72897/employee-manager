import { useEffect, useState } from "react";
import API from "../services/api";
import toast from "react-hot-toast";
import EditEmployeeModal from "./EditEmployeeModal";
import { FaEdit, FaTrash } from "react-icons/fa";

export default function EmployeeTable() {

  const [employees, setEmployees] = useState([]);
  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchEmployees = async () => {
    try {
      const res = await API.get("/active");
      setEmployees(res.data);
    } catch {
      toast.error("Could not load employees");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const deleteEmployee = async ({ _id: id, name }) => {
    if (!window.confirm(`Remove ${name} from the active list?`)) return;
    try {
      await API.delete(`/${id}`);
      toast.success("Employee Removed");
      fetchEmployees();
    } catch {
      toast.error("Could not remove employee");
    }
  };

  const term = search.trim().toLowerCase();
  const visible = employees.filter((emp) =>
    [emp.name, emp.email, emp.department].some((v) => String(v).toLowerCase().includes(term))
  );

  return (

    <div className="bg-slate-900 p-6 rounded-xl">

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, email or department"
        aria-label="Search employees"
        className="input mb-4"
      />

      <table className="w-full text-white text-left">
        <thead>
          <tr className="border-b border-gray-700">
            <th>Name</th>
            <th>Dept</th>
            <th>Salary</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>

          {visible.length === 0 && (
            <tr>
              <td colSpan="5" className="py-6 text-center text-gray-400">
                {loading ? "Loading..." : employees.length === 0 ? "No employees yet." : "No employees match your search."}
              </td>
            </tr>
          )}

          {visible.map(emp => (

            <tr key={emp._id} className="border-b border-gray-800">

              <td>{emp.name}</td>
              <td>{emp.department}</td>
              <td>₹{emp.salary}</td>

              <td>
                <span className="bg-green-600 px-2 py-1 rounded text-sm">
                  ACTIVE
                </span>
              </td>

              <td className="flex gap-4 py-2">

                <button
                  onClick={() => setEditData(emp)}
                  aria-label={`Edit ${emp.name}`}
                  className="text-blue-400 hover:text-blue-600"
                >
                  <FaEdit />
                </button>

                <button
                  onClick={() => deleteEmployee(emp)}
                  aria-label={`Remove ${emp.name}`}
                  className="text-red-400 hover:text-red-600"
                >
                  <FaTrash />
                </button>

              </td>

            </tr>
          ))}

        </tbody>
      </table>

      {editData &&
        <EditEmployeeModal
          employee={editData}
          close={() => setEditData(null)}
          refresh={fetchEmployees}
        />
      }

    </div>
  );
}
