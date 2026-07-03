// A leading = + - @ would run as a formula when the file is opened in a spreadsheet
const escapeCell = (value) => {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text) && typeof value !== "number") text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export const toCsv = (headers, rows) =>
  [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");

export function downloadCsv(name, headers, rows) {
  const url = URL.createObjectURL(new Blob(["\ufeff", toCsv(headers, rows)], { type: "text/csv" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Reads quoted cells, doubled quotes, line breaks inside cells and both kinds of line ends. */
export function parseCsv(text) {
  const rows = [[""]];
  let quoted = false;
  const input = text.replace(/^\ufeff/, "");
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    const row = rows.at(-1);
    if (quoted) {
      if (char !== '"') row[row.length - 1] += char;
      else if (input[i + 1] === '"') row[row.length - 1] += input[++i];
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ",") row.push("");
    else if (char === "\n") rows.push([""]);
    else if (char !== "\r") row[row.length - 1] += char;
  }
  return rows.filter((row) => row.some((cell) => cell.trim()));
}

const NAMES = { name: "name", email: "email", dept: "department", department: "department", position: "position", salary: "salary" };

/** Returns { people, problems }. A file exported by this app can be read again. */
export function readEmployees(text) {
  const [head = [], ...rows] = parseCsv(text);
  const keys = head.map((cell) => NAMES[cell.trim().toLowerCase()]);
  const missing = ["name", "email", "department", "salary"].filter((key) => !keys.includes(key));
  if (missing.length) return { people: [], problems: [`Missing columns: ${missing.join(", ")}`] };

  const people = [];
  const problems = [];
  rows.forEach((row, i) => {
    const person = {};
    keys.forEach((key, column) => key && (person[key] = (row[column] ?? "").trim().replace(/^'(?=[=+\-@])/, "")));
    const salary = Number(person.salary.replace(/[₹,\s]/g, ""));
    if (!person.name || !person.department) problems.push(`Row ${i + 2}: name or department is empty`);
    else if (!/^\S+@\S+\.\S+$/.test(person.email)) problems.push(`Row ${i + 2}: the email is not valid`);
    else if (people.some((other) => other.email.toLowerCase() === person.email.toLowerCase())) problems.push(`Row ${i + 2}: ${person.email} is already in this file`);
    else if (!person.salary || !(salary >= 0)) problems.push(`Row ${i + 2}: the salary is not a number`);
    else people.push({ ...person, salary });
  });
  return { people, problems };
}

export const EXAMPLE = {
  headers: ["Name", "Email", "Department", "Position", "Salary"],
  rows: [["Asha Rao", "asha@example.com", "Engineering", "Developer", 50000]],
};
