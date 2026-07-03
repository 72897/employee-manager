import { useEffect, useState } from "react";
import API from "../services/api";
import toast from "react-hot-toast";
import { anniversaries, joinedByYear, median, share } from "../services/people";

const rupees = (value) => `₹${Math.round(value).toLocaleString("en-IN")}`;

export default function Analytics() {

  const [employees, setEmployees] = useState(null);

  useEffect(() => {
    API.get("/active")
      .then((res) => setEmployees(res.data))
      .catch(() => {
        toast.error("Could not load employees");
        setEmployees([]);
      });
  }, []);

  if (!employees) return <p className="text-slate-600">Loading...</p>;
  if (employees.length === 0) return <p className="text-slate-600">No active employees to report on yet.</p>;

  const payroll = employees.reduce((sum, e) => sum + e.salary, 0);
  const departments = Object.entries(
    employees.reduce((acc, e) => {
      const row = acc[e.department] || { count: 0, total: 0 };
      acc[e.department] = { count: row.count + 1, total: row.total + e.salary };
      return acc;
    }, {})
  ).sort((a, b) => b[1].count - a[1].count);

  const soon = anniversaries(employees);
  const years = joinedByYear(employees).slice(-10);
  const most = Math.max(1, ...years.map(([, count]) => count));
  const cards = [
    ["Active employees", employees.length],
    ["Total salaries", rupees(payroll)],
    ["Average salary", rupees(payroll / employees.length)],
    ["Median salary", rupees(median(employees.map((e) => e.salary)))],
    ["Highest salary", rupees(Math.max(...employees.map((e) => e.salary)))],
  ];

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(([label, value]) => (
          <div key={label} className="bg-slate-900 text-white p-6 rounded-xl">
            <p className="text-gray-400 text-sm">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 text-white p-6 rounded-xl space-y-3">
        <h2 className="text-xl font-bold">By department</h2>
        {departments.map(([name, { count, total }]) => (
          <div key={name}>
            <div className="flex justify-between text-sm mb-1">
              <span>{name}</span>
              <span>{count} · average {rupees(total / count)} · {share(total, payroll)}% of salaries</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-sm">
              <div
                className="h-2 bg-blue-600 rounded-sm"
                style={{ width: `${(count / employees.length) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 text-white p-6 rounded-xl space-y-3">
        <h2 className="text-xl font-bold">Joined per year</h2>
        <ul className="flex items-end gap-3 h-40">
          {years.map(([year, count]) => (
            <li key={year} className="flex-1 h-full flex flex-col justify-end items-center text-sm">
              <span>{count}</span>
              <span className="w-full bg-blue-600 rounded-t" style={{ height: `${(count / most) * 70}%` }} />
              <span>{year}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-slate-900 text-white p-6 rounded-xl space-y-3">
        <h2 className="text-xl font-bold">Work anniversaries</h2>
        {soon.length === 0 && <p className="text-gray-400">Nobody in the next 30 days.</p>}
        <ul className="space-y-1">
          {soon.map(({ person, date, years }) => (
            <li key={person._id}>
              {person.name}: {years} {years === 1 ? "year" : "years"} on {date.toLocaleDateString("en-IN")}
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
}
