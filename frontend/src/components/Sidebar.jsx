import { FaUsers, FaChartBar } from "react-icons/fa";
import { motion } from "framer-motion";

export default function Sidebar() {

  return (
    <motion.div
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      className="h-screen w-60 bg-slate-950 p-5 fixed left-0 top-0"
    >

      <h2 className="text-white text-2xl font-bold mb-10">
        Admin Panel
      </h2>

      <div className="space-y-4">

        <div className="sidebar-item">
          <FaUsers />
          <span>Employees</span>
        </div>

        <div className="sidebar-item">
          <FaChartBar />
          <span>Analytics</span>
        </div>

      </div>

    </motion.div>
  );
}
