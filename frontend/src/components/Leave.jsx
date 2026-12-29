import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { problemOf, server } from "../services/api";
import Field from "./Field";

const KINDS = { VACATION: "Vacation", SICK: "Sick leave", UNPAID: "Unpaid leave" };
const STATUS = {
  PENDING: ["Waiting", "bg-amber-200 text-amber-950"],
  APPROVED: ["Approved", "bg-green-200 text-green-950"],
  REJECTED: ["Rejected", "bg-red-200 text-red-950"],
};
const day = (value) => new Date(`${value}T00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Leave({ user }) {
  const admin = user.role === "ADMIN";
  const [data, setData] = useState(null);
  const [problem, setProblem] = useState("");
  const [filter, setFilter] = useState(admin ? "PENDING" : "");

  const load = useCallback(async () => {
    try {
      setData((await server.get("/leaves")).data);
      setProblem("");
    } catch (error) {
      setProblem(problemOf(error));
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const run = async (request, message) => {
    try {
      await request();
      toast.success(message);
      return true;
    } catch (error) {
      toast.error(problemOf(error));
      return false;
    } finally {
      load();
    }
  };

  const ask = async (event) => {
    event.preventDefault();
    const form = event.target;
    if (await run(() => server.post("/leaves", Object.fromEntries(new FormData(form))), "Request sent")) form.reset();
  };

  const decide = (leave, status) => {
    const answer = status === "REJECTED" ? window.prompt("Why? The employee will see this.") : "";
    if (answer !== null) run(() => server.put(`/leaves/${leave._id}`, { status, answer }), STATUS[status][0]);
  };

  const shown = (data?.leaves ?? []).filter((leave) => !filter || leave.status === filter);
  const own = (leave) => user.employee && leave.employee?._id === user.employee._id;

  return (
    <div className="space-y-6">
      {user.employee && (
        <form onSubmit={ask} className="bg-slate-900 text-white p-6 rounded-xl space-y-3">
          <h2 className="text-xl font-bold">Ask for leave</h2>
          {data?.balance && (
            <p>
              {data.balance.allowance - data.balance.used} of {data.balance.allowance} vacation days left in {data.balance.year}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-sm text-gray-300">
              Kind
              <select name="kind" className="input mt-1">
                {Object.entries(KINDS).map(([kind, label]) => <option key={kind} value={kind}>{label}</option>)}
              </select>
            </label>
            <Field label="First day" name="from" type="date" required />
            <Field label="Last day" name="to" type="date" required />
            <Field label="Reason (optional)" name="reason" maxLength={300} />
          </div>
          <button className="btn-primary">Send request</button>
        </form>
      )}

      <section className="bg-slate-900 text-white p-6 rounded-xl space-y-4">
        <div className="flex flex-wrap justify-between gap-3">
          <h2 className="text-xl font-bold">{admin ? "All requests" : "My requests"}</h2>
          <select className="input w-auto!" aria-label="Status" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All</option>
            {Object.entries(STATUS).map(([status, [label]]) => <option key={status} value={status}>{label}</option>)}
          </select>
        </div>
        {problem && <p role="alert">{problem}</p>}
        {!problem && shown.length === 0 && <p className="text-gray-400">{data ? "No requests here." : "Loading..."}</p>}
        <ul className="space-y-3">
          {shown.map((leave) => (
            <li key={leave._id} className="bg-slate-800 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold">
                  {admin && `${leave.employee?.name ?? "Unknown"}: `}
                  {leave.from === leave.to ? day(leave.from) : `${day(leave.from)} to ${day(leave.to)}`}
                </p>
                <p className="text-gray-300">
                  {KINDS[leave.kind]}, {leave.days} working {leave.days === 1 ? "day" : "days"}{leave.reason && `. ${leave.reason}`}
                </p>
                {leave.decidedBy && <p className="text-sm text-gray-400">{leave.decidedBy}{leave.answer && `: ${leave.answer}`}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-1 rounded text-sm ${STATUS[leave.status][1]}`}>{STATUS[leave.status][0]}</span>
                {leave.status === "PENDING" && own(leave) && (
                  <button className="btn-secondary" onClick={() => run(() => server.delete(`/leaves/${leave._id}`), "Request taken back")}>Take back</button>
                )}
                {leave.status === "PENDING" && admin && !own(leave) && (
                  <>
                    <button className="btn-primary" onClick={() => decide(leave, "APPROVED")}>Approve</button>
                    <button className="btn-secondary" onClick={() => decide(leave, "REJECTED")}>Reject</button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
