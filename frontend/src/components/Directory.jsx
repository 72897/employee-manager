import { useEffect, useState } from "react";
import API, { problemOf } from "../services/api";

export default function Directory() {
  const [people, setPeople] = useState(null);
  const [problem, setProblem] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    API.get("/active").then(({ data }) => setPeople(data)).catch((error) => setProblem(problemOf(error)));
  }, []);

  const term = search.trim().toLowerCase();
  const shown = (people ?? [])
    .filter((person) => `${person.name} ${person.email} ${person.department} ${person.position}`.toLowerCase().includes(term))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="bg-slate-900 text-white p-6 rounded-xl space-y-4">
      <input type="search" className="input" aria-label="Search colleagues" placeholder="Search by name or department" value={search} onChange={(e) => setSearch(e.target.value)} />
      {problem && <p role="alert">{problem}</p>}
      {!problem && shown.length === 0 && <p className="text-gray-400">{people ? "Nobody found." : "Loading..."}</p>}
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((person) => (
          <li key={person._id} className="bg-slate-800 rounded-lg p-4 min-w-0">
            <p className="font-bold">{person.name}</p>
            <p className="text-gray-300">{[person.position, person.department].filter(Boolean).join(", ")}</p>
            <a className="underline break-words" href={`mailto:${person.email}`}>{person.email}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
