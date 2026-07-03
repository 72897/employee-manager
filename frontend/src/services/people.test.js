import { expect, test } from "vitest";
import * as rules from "./people";

const date = (year, month, day) => new Date(year, month - 1, day);

test("time with the company", () => {
  const now = date(2026, 3, 15);
  expect(rules.tenure(date(2024, 1, 15), now)).toBe("2 y 2 m");
  expect(rules.tenure(date(2025, 3, 15), now)).toBe("1 y");
  expect(rules.tenure(date(2026, 2, 16), now)).toBe("New");
  expect(rules.tenure(date(2026, 4, 1), now)).toBe("Starts soon");
  expect(rules.tenure(undefined, now)).toBe("-");
});

test("anniversaries of the next 30 days, also after New Year", () => {
  const people = [
    { name: "Asha", joinedOn: date(2020, 1, 5) },
    { name: "Ravi", joinedOn: date(2021, 12, 20) },
    { name: "Mina", joinedOn: date(2022, 6, 1) },
    { name: "Omar", joinedOn: date(2025, 12, 25) },
  ];
  const found = rules.anniversaries(people, date(2025, 12, 20));
  expect(found.map(({ person, years, left }) => [person.name, years, left])).toEqual([["Ravi", 4, 0], ["Asha", 6, 16]]);
});

test("median", () => {
  expect(rules.median([])).toBe(0);
  expect(rules.median([100, 9, 20])).toBe(20);
  expect(rules.median([100, 10, 20, 30])).toBe(25);
});

test("salary range", () => {
  expect(rules.inRange(500, { min: "", max: "" })).toBe(true);
  expect(rules.inRange(500, { min: "500", max: "500" })).toBe(true);
  expect(rules.inRange(500, { min: "501", max: "" })).toBe(false);
  expect(rules.inRange(500, { min: "", max: "0" })).toBe(false);
});

test("new employees per year, with empty years", () => {
  const people = [2024, 2026, 2024].map((year) => ({ joinedOn: date(year, 5, 5) }));
  expect(rules.joinedByYear([...people, {}])).toEqual([[2024, 2], [2025, 0], [2026, 1]]);
  expect(rules.joinedByYear([])).toEqual([]);
});

test("share in percent", () => {
  expect([rules.share(1, 3), rules.share(5, 5), rules.share(0, 0)]).toEqual([33, 100, 0]);
});
