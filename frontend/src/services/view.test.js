import { expect, test } from "vitest";
import { readSort, saveSort } from "./view";

test("the order survives a reload, and damaged values do not break it", () => {
  const box = { value: null, getItem: () => box.value, setItem: (_, value) => (box.value = value) };
  const read = () => readSort(["name", "salary"], box);
  const start = { key: "name", direction: 1 };
  expect(read()).toEqual(start);
  saveSort({ key: "salary", direction: -1 }, box);
  expect(read()).toEqual({ key: "salary", direction: -1 });
  for (const value of ["{", '{"key":"age","direction":1}', '{"key":"name","direction":5}']) {
    box.value = value;
    expect(read()).toEqual(start);
  }
});
