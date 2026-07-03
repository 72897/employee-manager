import { expect, test } from "vitest";
import { EXAMPLE, parseCsv, readEmployees, toCsv } from "./csv";

test("quotes cells and doubles inner quotes", () => {
  expect(toCsv(["Name", "Salary"], [['Asha "A" Rao, Pune', 5000]])).toBe('"Name","Salary"\r\n"Asha ""A"" Rao, Pune","5000"');
});

test("text that looks like a formula is made harmless, numbers are kept", () => {
  expect(toCsv(["a", "b"], [["=HYPERLINK(1)", -5]])).toBe('"a","b"\r\n"\'=HYPERLINK(1)","-5"');
});

test("missing values become empty cells", () => {
  expect(toCsv(["a", "b"], [[undefined, null]])).toBe('"a","b"\r\n"",""');
});

test("reads back what it wrote", () => {
  const rows = [["a,b", 'say "hi"'], ["two\nlines", "x"]];
  expect(parseCsv(`\ufeff${toCsv(["One", "Two"], rows)}\r\n`)).toEqual([["One", "Two"], ...rows]);
});

test("employees with mistakes are reported with their row", () => {
  const { people, problems } = readEmployees('Name,Email,Dept,Salary\nAsha,asha@example.com,IT,"₹50,000"\nRavi,ravi,IT,1\n,x@example.com,IT,1\nMina,mina@example.com,HR,lots');
  expect(people).toEqual([{ name: "Asha", email: "asha@example.com", department: "IT", salary: 50000 }]);
  expect(problems).toEqual(["Row 3: the email is not valid", "Row 4: name or department is empty", "Row 5: the salary is not a number"]);
  expect(readEmployees("Name\nAsha").problems[0]).toContain("email, department, salary");
});

test("an email that comes twice is reported", () => {
  const { people, problems } = readEmployees("Name,Email,Dept,Salary\nAsha,a@example.com,IT,1\nAsha R,A@example.com,IT,2");
  expect(people).toHaveLength(1);
  expect(problems).toEqual(["Row 3: A@example.com is already in this file"]);
});

test("the example file can be imported", () => {
  const { people, problems } = readEmployees(toCsv(EXAMPLE.headers, EXAMPLE.rows));
  expect(problems).toEqual([]);
  expect(people[0]).toEqual({ name: "Asha Rao", email: "asha@example.com", department: "Engineering", position: "Developer", salary: 50000 });
});
