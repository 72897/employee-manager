import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";
import AddEmployeeModal from "./components/AddEmployeeModal";
import Analytics from "./components/Analytics";
import Directory from "./components/Directory";
import EmployeeTable from "./components/EmployeeTable";
import ImportCsv from "./components/ImportCsv";
import Leave from "./components/Leave";
import Log from "./components/Log";
import Logins from "./components/Logins";
import Password from "./components/Password";
import Profile from "./components/Profile";
import Sidebar, { LABELS } from "./components/Sidebar";
import SignIn from "./components/SignIn";
import { problemOf, server } from "./services/api";
import { readToken, saveToken, viewsOf } from "./services/session";

function App() {
  // undefined while the saved session is checked, null when nobody is signed in
  const [user, setUser] = useState(() => (readToken() ? undefined : null));
  const [problem, setProblem] = useState("");
  const [open, setOpen] = useState(false);
  const [chosen, setView] = useState("");
  // Changing this value makes the views load the latest employees
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const leave = () => setUser(null);
    window.addEventListener("signed-out", leave);
    if (readToken()) {
      server
        .get("/auth/me")
        .then(({ data }) => setUser(data))
        .catch((error) => error.response?.status !== 401 && setProblem(problemOf(error)));
    }
    return () => window.removeEventListener("signed-out", leave);
  }, []);

  const signOut = async () => {
    await server.post("/auth/logout").catch(() => {});
    saveToken(null);
    setView("");
    setUser(null);
  };

  if (user === null) return <SignIn onSignIn={setUser} />;
  if (!user) return <p role="status" className="p-8">{problem || "Loading..."}</p>;

  if (user.mustChange) {
    return (
      <main className="min-h-screen grid place-items-center p-4">
        <Toaster />
        <Password forced onDone={() => setUser({ ...user, mustChange: false })} />
      </main>
    );
  }

  const views = viewsOf(user);
  const view = views.includes(chosen) ? chosen : views[0];
  const refresh = () => setVersion((v) => v + 1);

  return (
    <div className="md:flex">
      <Sidebar user={user} views={views} view={view} onChange={setView} onSignOut={signOut} />
      <Toaster />

      <main className="md:ml-60 p-4 md:p-8 w-full min-w-0">
        <div className="flex flex-wrap gap-3 justify-between mb-6">
          <h1 className="text-slate-900 text-3xl font-bold">
            {view === "employees" ? "Employee Dashboard" : LABELS[view][0]}
          </h1>

          {view === "employees" && (
            <div className="flex flex-wrap items-start gap-3">
              <ImportCsv refresh={refresh} />
              <button onClick={() => setOpen(true)} className="btn-primary">
                + Add Employee
              </button>
            </div>
          )}
        </div>

        {view === "employees" && <EmployeeTable key={version} />}
        {view === "analytics" && <Analytics />}
        {view === "leave" && <Leave user={user} />}
        {view === "logins" && <Logins user={user} />}
        {view === "log" && <Log />}
        {view === "profile" && <Profile user={user} />}
        {view === "directory" && <Directory />}
        {view === "password" && <Password />}
      </main>

      {open && <AddEmployeeModal close={() => setOpen(false)} refresh={refresh} />}
    </div>
  );
}

export default App;
