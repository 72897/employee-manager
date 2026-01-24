import { useState } from "react";
import Sidebar from "./components/Sidebar";
import EmployeeTable from "./components/EmployeeTable";
import AddEmployeeModal from "./components/AddEmployeeModal";
import { Toaster } from "react-hot-toast";

function App() {

  const [open, setOpen] = useState(false);

  return (
    <div className="flex">

      <Sidebar />
      <Toaster />

      <div className="ml-60 p-8 w-full">

        <div className="flex justify-between mb-6">

          <h1 className="text-white text-3xl font-bold">
            Employee Dashboard
          </h1>

          <button
            onClick={() => setOpen(true)}
            className="btn-primary"
          >
            + Add Employee
          </button>

        </div>

        <EmployeeTable />

      </div>

      {open &&
        <AddEmployeeModal
          close={() => setOpen(false)}
          refresh={() => window.location.reload()}
        />
      }

    </div>
  );
}

export default App;
