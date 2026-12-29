import { useEffect, useState } from "react";
import { problemOf, server } from "../services/api";

export default function Log() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let current = true;
    server
      .get("/log", { params: { page } })
      .then((answer) => current && setData(answer.data))
      .catch((error) => current && setProblem(problemOf(error)));
    return () => {
      current = false;
    };
  }, [page]);

  return (
    <section className="bg-slate-900 text-white p-6 rounded-xl space-y-4">
      <p className="text-gray-300">Who changed what. Entries cannot be edited or deleted here.</p>
      {problem && <p role="alert">{problem}</p>}
      {data?.entries.length === 0 && <p className="text-gray-400">Nothing happened yet.</p>}
      <ul className="space-y-3">
        {data?.entries.map((entry) => (
          <li key={entry._id} className="bg-slate-800 rounded-lg p-4">
            <p><strong>{entry.action}</strong>: {entry.target}</p>
            {entry.changes.map((change) => (
              <p key={change.field} className="text-gray-300">{change.field}: {change.from && `${change.from} → `}{change.to || "empty"}</p>
            ))}
            <p className="text-sm text-gray-400">{entry.by}, {new Date(entry.at).toLocaleString("en-IN")}</p>
          </li>
        ))}
      </ul>
      {data?.pages > 1 && (
        <div className="flex items-center justify-end gap-3">
          <button className="btn-secondary disabled:opacity-50" disabled={page === 1} onClick={() => setPage(page - 1)}>Newer</button>
          <span>Page {data.page} of {data.pages}</span>
          <button className="btn-secondary disabled:opacity-50" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Older</button>
        </div>
      )}
    </section>
  );
}
