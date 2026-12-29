import { FaCalendarAlt, FaChartBar, FaHistory, FaKey, FaLock, FaSignOutAlt, FaUser, FaUsers } from "react-icons/fa";
import { motion } from "framer-motion";

export const LABELS = {
  employees: ["Employees", FaUsers],
  analytics: ["Analytics", FaChartBar],
  leave: ["Leave", FaCalendarAlt],
  logins: ["Logins", FaKey],
  log: ["Change log", FaHistory],
  profile: ["My profile", FaUser],
  directory: ["Colleagues", FaUsers],
  password: ["Password", FaLock],
};

export default function Sidebar({ user, views, view, onChange, onSignOut }) {
  return (
    <motion.nav
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      className="md:h-screen md:w-60 bg-slate-950 p-5 md:fixed left-0 top-0 md:overflow-y-auto"
    >
      <h2 className="text-white text-2xl font-bold">{user.role === "ADMIN" ? "Admin Panel" : "Staff"}</h2>
      <p className="text-gray-400 mb-3 md:mb-8 break-words">{user.name}</p>

      <div className="flex flex-wrap gap-2 md:block md:space-y-2">
        {views.map((id) => {
          const [label, Icon] = LABELS[id];
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              aria-current={view === id ? "page" : undefined}
              className={`sidebar-item md:w-full ${view === id ? "bg-slate-800" : ""}`}
            >
              <Icon />
              <span>{label}</span>
            </button>
          );
        })}
        <button onClick={onSignOut} className="sidebar-item md:w-full">
          <FaSignOutAlt />
          <span>Sign out</span>
        </button>
      </div>
    </motion.nav>
  );
}
