import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import API, { problemOf, server } from "../services/api";

const ROLES = { STAFF: "Staff", ADMIN: "Admin" };

export default function Logins({ user: me }) {
  const [users, setUsers] = useState([]);
  const [people, setPeople] = useState([]);
  const [issued, setIssued] = useState(null);

  const load = useCallback(async () => {
    try {
      const [first, second] = await Promise.all([server.get("/users"), API.get("/active")]);
      setUsers(first.data);
      setPeople(second.data);
    } catch (error) {
      toast.error(problemOf(error));
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const run = async (request, then) => {
    try {
      const { data } = await request();
      then?.(data);
    } catch (error) {
      toast.error(problemOf(error));
    }
    load();
  };

  const without = people.filter((person) => !users.some((user) => user.employee?._id === person._id));

  const create = (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target));
    const person = without.find((item) => item._id === form.employee);
    run(() => server.post("/users", form), ({ password }) => setIssued({ name: person.name, email: person.email, password }));
  };

  const reset = (user) =>
    window.confirm(`Give ${user.name} a new temporary password? They are signed out everywhere.`) &&
    run(() => server.post(`/users/${user._id}/reset`), ({ password }) => setIssued({ name: user.name, email: user.email, password }));

  const remove = (user) =>
    window.confirm(`Delete the login of ${user.name}? The employee stays in the list.`) &&
    run(() => server.delete(`/users/${user._id}`), () => toast.success("Login deleted"));

  return (
    <div className="space-y-6">
      {issued && (
        <div role="status" className="bg-amber-100 text-slate-900 p-4 rounded-xl">
          <p>
            Give this to {issued.name} in person. It is only shown now: <strong>{issued.email}</strong> with the temporary password{" "}
            <code className="font-bold select-all">{issued.password}</code>
          </p>
          <button className="underline mt-2" onClick={() => setIssued(null)}>Hide it</button>
        </div>
      )}
      <form onSubmit={create} className="bg-slate-900 text-white p-6 rounded-xl flex flex-wrap items-end gap-3">
        <label className="text-sm text-gray-300">
          Employee without a login
          <select name="employee" className="input mt-1" required>
            {without.map((person) => <option key={person._id} value={person._id}>{person.name} ({person.email})</option>)}
          </select>
        </label>
        <label className="text-sm text-gray-300">
          Role
          <select name="role" className="input mt-1">
            {Object.entries(ROLES).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
          </select>
        </label>
        <button className="btn-primary disabled:opacity-50" disabled={without.length === 0}>Create login</button>
      </form>
      <ul className="bg-slate-900 text-white p-6 rounded-xl space-y-3">
        {users.map((user) => (
          <li key={user._id} className="bg-slate-800 rounded-lg p-4 flex flex-wrap justify-between items-center gap-3">
            <div className="min-w-0">
              <p className="font-bold">{user.name}{user._id === me._id && " (you)"}</p>
              <p className="text-gray-300 break-words">{user.email}</p>
              {user.employee?.status === "INACTIVE" && <p className="text-sm text-amber-200">Has left, cannot sign in</p>}
              {user.mustChange && <p className="text-sm text-gray-400">Still has the temporary password</p>}
            </div>
            {user._id === me._id ? (
              <span>{ROLES[user.role]}</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                <select
                  className="input w-auto!"
                  aria-label={`Role of ${user.name}`}
                  value={user.role}
                  onChange={(e) => run(() => server.put(`/users/${user._id}`, { role: e.target.value }), () => toast.success("Role changed"))}
                >
                  {Object.entries(ROLES).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
                </select>
                <button className="btn-secondary" onClick={() => reset(user)}>New password</button>
                <button className="btn-secondary" onClick={() => remove(user)}>Delete login</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
