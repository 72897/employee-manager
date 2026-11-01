import { FaUsers, FaChartBar } from "react-icons/fa";
import { motion } from "framer-motion";

const items = [
  { id: "employees", label: "Employees", icon: <FaUsers /> },
  { id: "analytics", label: "Analytics", icon: <FaChartBar /> },
];

export default function Sidebar({ view, onChange }) {

  return (
    <motion.div
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      className="md:h-screen md:w-60 bg-slate-950 p-5 md:fixed left-0 top-0"
    >

      <h2 className="text-white text-2xl font-bold mb-3 md:mb-10">
        Admin Panel
      </h2>

      <div className="flex gap-2 md:block md:space-y-4">

        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`sidebar-item w-full ${view === item.id ? "bg-slate-800" : ""}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}

      </div>

    </motion.div>
  );
}
