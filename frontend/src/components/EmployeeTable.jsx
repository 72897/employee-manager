import { useEffect, useState } from "react";
import API from "../services/api";
import toast from "react-hot-toast";
import EditEmployeeModal from "./EditEmployeeModal";
import { FaEdit, FaTrash } from "react-icons/fa";

export default function EmployeeTable() {

  const [employees, setEmployees] = useState([]);
  const [editData, setEditData] = useState(null);

  const fetchEmployees = async () => {
    try {
      const res = await API.get("/active");
      setEmployees(res.data);
    } catch {
      toast.error("Could not load employees");
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const deleteEmployee = async (id) => {
    try {
      await API.delete(`/${id}`);
      toast.success("Employee Removed");
      fetchEmployees();
    } catch {
      toast.error("Could not remove employee");
    }
  };

  return (

    <div className="bg-slate-900 p-6 rounded-xl">

      <table className="w-full text-white">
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

          {employees.map(emp => (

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
                  className="text-blue-400 hover:text-blue-600"
                >
                  <FaEdit />
                </button>

                <button
                  onClick={() => deleteEmployee(emp._id)}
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
