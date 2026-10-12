import { expect, test } from "vitest";
import { toCsv } from "./csv";

test("quotes cells and doubles inner quotes", () => {
  expect(toCsv(["Name", "Salary"], [['Asha "A" Rao, Pune', 5000]])).toBe('"Name","Salary"\r\n"Asha ""A"" Rao, Pune","5000"');
});

test("text that looks like a formula is made harmless, numbers are kept", () => {
  expect(toCsv(["a", "b"], [["=HYPERLINK(1)", -5]])).toBe('"a","b"\r\n"\'=HYPERLINK(1)","-5"');
});

test("missing values become empty cells", () => {
  expect(toCsv(["a", "b"], [[undefined, null]])).toBe('"a","b"\r\n"",""');
});
