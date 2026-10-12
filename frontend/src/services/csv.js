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
