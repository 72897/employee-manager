import { useRef, useState } from "react";
import toast from "react-hot-toast";
import API from "../services/api";
import { downloadCsv, EXAMPLE, readEmployees } from "../services/csv";

export default function ImportCsv({ refresh }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState([]);

  const load = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setBusy(true);
    const { people, problems: found } = readEmployees(await file.text());
    let added = 0;
    // One after the other, so a large file does not flood the server
    for (const person of people) {
      try {
        await API.post("/", person);
        added++;
      } catch (error) {
        found.push(`${person.email}: ${error.response?.data?.error ?? "could not be saved"}`);
      }
    }
    setProblems(found);
    setBusy(false);
    input.current.value = "";
    if (added) {
      toast.success(`${added} ${added === 1 ? "employee" : "employees"} added`);
      refresh();
    }
  };

  return (
    <div>
      <input ref={input} type="file" accept=".csv,text/csv" onChange={load} hidden />
      <button className="btn-secondary disabled:opacity-50" disabled={busy} onClick={() => input.current.click()}>
        {busy ? "Adding..." : "Import CSV"}
      </button>
      <button className="block mt-1 text-sm underline" onClick={() => downloadCsv("employees-example.csv", EXAMPLE.headers, EXAMPLE.rows)}>
        Example file
      </button>
      {problems.length > 0 && (
        <ul role="alert" className="mt-2 text-sm text-red-700">
          {problems.map((problem) => <li key={problem}>{problem}</li>)}
        </ul>
      )}
    </div>
  );
}
