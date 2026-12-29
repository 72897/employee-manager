import { expect, test } from "vitest";
import { viewsOf } from "./session";

test("staff never see the admin views", () => {
  const staff = viewsOf({ role: "STAFF", employee: {} });
  for (const view of ["employees", "analytics", "logins", "log"]) expect(staff).not.toContain(view);
});
test("an admin has a profile only when there is an employee", () => {
  expect(viewsOf({ role: "ADMIN" })).not.toContain("profile");
  expect(viewsOf({ role: "ADMIN", employee: {} })).toContain("profile");
});
