import { useCallback, useEffect, useState } from "react";
import API from "../services/api";
import toast from "react-hot-toast";
import EditEmployeeModal from "./EditEmployeeModal";
import { downloadCsv } from "../services/csv";
import { inRange, tenure } from "../services/people";
import { readSort, saveSort } from "../services/view";
import { FaEdit, FaTrash, FaUndo } from "react-icons/fa";

const PAGE_SIZE = 10;

const COLUMNS = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "department", label: "Dept" },
  { key: "position", label: "Position" },
  { key: "salary", label: "Salary" },
  { key: "joinedOn", label: "Joined" },
];

const formatDate = (value) => (value ? new Date(value).toLocaleDateString("en-IN") : "-");

export default function EmployeeTable() {

  const [employees, setEmployees] = useState([]);
  const [editData, setEditData] = useState(null);
  const [status, setStatus] = useState("active");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [range, setRange] = useState({ min: "", max: "" });
  const [sort, setSort] = useState(() => readSort(COLUMNS.map((column) => column.key)));
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await API.get(`/${status}`);
      setEmployees(res.data);
    } catch {
      toast.error("Could not load employees");
    }
    setLoading(false);
  }, [status]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => saveSort(sort), [sort]);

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

  const restoreEmployee = async ({ _id: id }) => {
    try {
      await API.put(`/${id}/restore`);
      toast.success("Employee Restored");
      fetchEmployees();
    } catch {
      toast.error("Could not restore employee");
    }
  };

  const changeStatus = (next) => {
    setStatus(next);
    setEmployees([]);
    setLoading(true);
    setDepartment("");
    setPage(1);
  };

  const changeSort = (key) =>
    setSort((old) => ({ key, direction: old.key === key ? -old.direction : 1 }));

  const departments = [...new Set(employees.map((emp) => emp.department))].sort();
  const term = search.trim().toLowerCase();
  const visible = employees
    .filter((emp) => !department || emp.department === department)
    .filter((emp) => inRange(emp.salary, range))
    .filter((emp) =>
      [emp.name, emp.email, emp.department, emp.position].some((v) => String(v ?? "").toLowerCase().includes(term))
    )
    .sort((a, b) => {
      const [x, y] = [a[sort.key] ?? "", b[sort.key] ?? ""];
      return (typeof x === "number" ? x - y : String(x).localeCompare(String(y))) * sort.direction;
    });

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const exportCsv = () =>
    downloadCsv(
      `employees-${status}.csv`,
      COLUMNS.map((c) => c.label),
      visible.map((emp) => COLUMNS.map(({ key }) => (key === "joinedOn" ? formatDate(emp[key]) : emp[key])))
    );

  const copyEmails = async () => {
    try {
      await navigator.clipboard.writeText(visible.map((emp) => emp.email).join(", "));
      toast.success(`${visible.length} email ${visible.length === 1 ? "address" : "addresses"} copied`);
    } catch {
      toast.error("Your browser did not allow copying");
    }
  };

  return (

    <div className="bg-slate-900 p-6 rounded-xl">

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name, email or department"
          aria-label="Search employees"
          className="input flex-1 min-w-60"
        />
        <select
          value={department}
          onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
          aria-label="Department"
          className="input w-auto!"
        >
          <option value="">All departments</option>
          {departments.map((name) => <option key={name}>{name}</option>)}
        </select>
        {[["min", "Lowest salary"], ["max", "Highest salary"]].map(([key, label]) => (
          <input
            key={key}
            type="number"
            min="0"
            value={range[key]}
            onChange={(e) => { setRange({ ...range, [key]: e.target.value }); setPage(1); }}
            placeholder={label}
            aria-label={label}
            className="input w-40!"
          />
        ))}
        <select
          value={status}
          onChange={(e) => changeStatus(e.target.value)}
          aria-label="Status"
          className="input w-auto!"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button onClick={exportCsv} disabled={visible.length === 0} className="btn-secondary disabled:opacity-50">
          Export CSV
        </button>
        <button onClick={copyEmails} disabled={visible.length === 0} className="btn-secondary disabled:opacity-50">
          Copy emails
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="employee-table w-full text-white text-left">
          <thead>
            <tr className="border-b border-gray-700">
              {COLUMNS.map(({ key, label }) => (
                <th key={key} aria-sort={sort.key === key ? (sort.direction === 1 ? "ascending" : "descending") : "none"}>
                  <button onClick={() => changeSort(key)} className="font-bold cursor-pointer">
                    {label} {sort.key === key && (sort.direction === 1 ? "▲" : "▼")}
                  </button>
                </th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {rows.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 1} className="py-6 text-center text-gray-400">
                  {loading ? "Loading..." : employees.length === 0 ? `No ${status} employees yet.` : "No employees match your search."}
                </td>
              </tr>
            )}

            {rows.map(emp => (

              <tr key={emp._id} className="border-b border-gray-800">

                <td>{emp.name}</td>
                <td>{emp.email}</td>
                <td>{emp.department}</td>
                <td>{emp.position || "-"}</td>
                <td>₹{emp.salary.toLocaleString("en-IN")}</td>
                <td>
                  {formatDate(emp.joinedOn)}
                  <span className="block text-sm text-gray-400">{tenure(emp.joinedOn)}</span>
                </td>

                <td>
                  <div className="flex gap-4">
                    {status === "inactive" ? (
                      <button
                        onClick={() => restoreEmployee(emp)}
                        aria-label={`Restore ${emp.name}`}
                        className="text-green-400 hover:text-green-600"
                      >
                        <FaUndo />
                      </button>
                    ) : (
                      <>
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
                      </>
                    )}
                  </div>
                </td>

              </tr>
            ))}

          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-end gap-3 mt-4 text-white">
          <button className="btn-secondary disabled:opacity-50" disabled={current === 1} onClick={() => setPage(current - 1)}>
            Previous
          </button>
          <span>Page {current} of {pages}</span>
          <button className="btn-secondary disabled:opacity-50" disabled={current === pages} onClick={() => setPage(current + 1)}>
            Next
          </button>
        </div>
      )}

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
