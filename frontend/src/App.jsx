import { useState } from "react";
import Analytics from "./components/Analytics";
import Sidebar from "./components/Sidebar";
import EmployeeTable from "./components/EmployeeTable";
import AddEmployeeModal from "./components/AddEmployeeModal";
import ImportCsv from "./components/ImportCsv";
import { Toaster } from "react-hot-toast";

function App() {

  const [open, setOpen] = useState(false);
  const [view, setView] = useState("employees");
  // Changing this value makes the views load the latest employees
  const [version, setVersion] = useState(0);

  return (
    <div className="md:flex">

      <Sidebar view={view} onChange={setView} />
      <Toaster />

      <div className="md:ml-60 p-4 md:p-8 w-full min-w-0">

        <div className="flex flex-wrap gap-3 justify-between mb-6">

          <h1 className="text-slate-900 text-3xl font-bold">
            {view === "analytics" ? "Analytics" : "Employee Dashboard"}
          </h1>

          <div className="flex flex-wrap items-start gap-3">
            <ImportCsv refresh={() => setVersion((v) => v + 1)} />
            <button
              onClick={() => setOpen(true)}
              className="btn-primary"
            >
              + Add Employee
            </button>
          </div>

        </div>

        {view === "analytics" ? (
          <Analytics key={version} />
        ) : (
          <EmployeeTable key={version} />
        )}

      </div>

      {open &&
        <AddEmployeeModal
          close={() => setOpen(false)}
          refresh={() => setVersion((v) => v + 1)}
        />
      }

    </div>
  );
}

export default App;
