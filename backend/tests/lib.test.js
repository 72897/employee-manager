const assert = require("node:assert/strict");
const { test } = require("node:test");
const { leaveProblem, workDays } = require("../lib/leave");
const { compare } = require("../lib/log");
const security = require("../lib/security");

test("passwords are salted and checked", async () => {
  const [one, two] = await Promise.all([security.hashPassword("correct horse"), security.hashPassword("correct horse")]);
  assert.notEqual(one, two);
  assert.equal(await security.checkPassword("correct horse", one), true);
  assert.equal(await security.checkPassword("wrong horse", one), false);
  assert.equal(await security.checkPassword("anything", undefined), false);
});

test("weak passwords are refused", () => {
  assert.match(security.passwordProblem("short"), /10/);
  assert.match(security.passwordProblem("aaaaaaaaaaaa"), /guess/);
  assert.match(security.passwordProblem({ $ne: 1 }), /10/);
  assert.equal(security.passwordProblem(security.temporaryPassword()), "");
});

test("five wrong tries block for a while", () => {
  let time = 0;
  const limiter = security.createLimiter(5, 1000, () => time);
  for (let i = 0; i < 5; i++) {
    assert.equal(limiter.blocked("a"), false);
    limiter.fail("a");
  }
  assert.equal(limiter.blocked("a"), true);
  assert.equal(limiter.blocked("b"), false);
  time = 1001;
  assert.equal(limiter.blocked("a"), false);
});

test("only working days are counted", () => {
  assert.equal(workDays("2026-03-06", "2026-03-09"), 2);
  assert.equal(workDays("2026-03-07", "2026-03-08"), 0);
  assert.equal(leaveProblem("2026-03-06", "2026-03-09"), "");
  assert.match(leaveProblem("2026-02-30", "2026-03-09"), /Choose/);
  assert.match(leaveProblem("2026-03-09", "2026-03-06"), /before/);
  assert.match(leaveProblem("2026-12-30", "2027-01-02"), /each year/);
  assert.match(leaveProblem("2026-03-07", "2026-03-08"), /no working day/);
});

test("only real changes are listed", () => {
  const changes = compare({ salary: 50, name: "A", position: undefined }, { salary: 60, name: "A", position: "" }, ["salary", "name", "position"]);
  assert.deepEqual(changes, [{ field: "salary", from: "50", to: "60" }]);
});
