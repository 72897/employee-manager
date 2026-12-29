import { tenure } from "../services/people";

export default function Profile({ user }) {
  const { employee } = user;
  if (!employee) return <p>Your login does not belong to an employee.</p>;
  const rows = {
    Name: employee.name,
    Email: employee.email,
    Department: employee.department,
    Position: employee.position || "-",
    Salary: `₹${employee.salary.toLocaleString("en-IN")}`,
    Joined: `${new Date(employee.joinedOn).toLocaleDateString("en-IN")} (${tenure(employee.joinedOn)})`,
  };
  return (
    <div className="bg-slate-900 text-white p-6 rounded-xl max-w-xl">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        {Object.entries(rows).map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-gray-400">{label}</dt>
            <dd className="break-words min-w-0">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-gray-400">Is something wrong? Ask your admin to change it.</p>
    </div>
  );
}
