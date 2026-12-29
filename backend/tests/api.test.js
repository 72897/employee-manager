const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server-core");
const createApp = require("../app");

let mongo, server, base, admin, staff, staffLogin, asha;

async function call(method, path, token, body) {
  const response = await fetch(base + path, {
    method,
    headers: { "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

// A database of its own that disappears after the tests
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.closeAllConnections();
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

test("nothing is open without a login", async () => {
  for (const path of ["/employees/active", "/employees/inactive", "/leaves", "/users", "/log", "/auth/me"]) {
    assert.equal((await call("GET", path)).status, 401, path);
  }
});

test("only one first admin can be set up", async () => {
  assert.equal((await call("GET", "/auth/setup")).body.needed, true);
  const person = (email) => ({ name: "Boss", email, password: "a good password" });
  const answers = await Promise.all([call("POST", "/auth/setup", null, person("boss@example.com")), call("POST", "/auth/setup", null, person("thief@example.com"))]);
  assert.deepEqual(answers.map((answer) => answer.status).sort(), [201, 409]);
  admin = answers.find((answer) => answer.status === 201).body.token;
  assert.equal((await call("GET", "/auth/setup")).body.needed, false);
});

test("the admin adds people and logins", async () => {
  const add = (name, extra) => call("POST", "/employees", admin, { name, email: `${name}@example.com`, department: "IT", salary: 500, ...extra });
  const added = await add("asha", { status: "INACTIVE" });
  assert.equal(added.status, 201);
  assert.equal(added.body.status, "ACTIVE");
  asha = added.body;
  assert.equal((await add("asha")).status, 400);
  await add("ravi");
  const login = await call("POST", "/users", admin, { employee: asha._id });
  assert.equal(login.status, 201);
  staffLogin = login.body;
  assert.equal((await call("POST", "/users", admin, { employee: asha._id })).status, 409);
});

test("a temporary password must be changed first", async () => {
  const answer = await call("POST", "/auth/login", null, { email: "ASHA@example.com", password: staffLogin.password });
  assert.equal(answer.status, 200);
  assert.equal(answer.body.user.password, undefined);
  staff = answer.body.token;
  assert.equal((await call("GET", "/employees/active", staff)).status, 403);
  const change = (current, next) => call("PUT", "/auth/password", staff, { current, next });
  assert.equal((await change("wrong", "another password")).status, 400);
  assert.equal((await change(staffLogin.password, "another password")).status, 204);
  assert.equal((await call("GET", "/employees/active", staff)).status, 200);
});

test("staff see colleagues but no salaries", async () => {
  const { body } = await call("GET", "/employees/active", staff);
  assert.equal(body.length, 2);
  assert.ok(body.every((person) => !("salary" in person) && !("joinedOn" in person)));
  assert.equal((await call("GET", "/auth/me", staff)).body.employee.salary, 500);
  for (const [method, path] of [["GET", `/employees/${asha._id}`], ["PUT", `/employees/${asha._id}`], ["DELETE", `/employees/${asha._id}`], ["POST", "/employees"], ["GET", "/users"], ["GET", "/log"]]) {
    assert.equal((await call(method, path, staff, method === "GET" ? undefined : { salary: 9999 })).status, 403, path);
  }
});

test("leave is asked for, checked and decided once", async () => {
  const ask = (from, to, kind = "VACATION") => call("POST", "/leaves", staff, { from, to, kind });
  const first = await ask("2026-03-02", "2026-03-06");
  assert.equal(first.body.days, 5);
  assert.equal((await ask("2026-03-06", "2026-03-10")).status, 409);
  assert.match((await ask("2026-04-01", "2026-04-30")).body.error, /only 15 are left/);
  assert.equal((await ask("2026-04-01", "2026-04-30", "UNPAID")).status, 201);
  assert.equal((await ask("2026-05-04", "2026-05-04", "PARTY")).status, 400);
  const decide = (token, status) => call("PUT", `/leaves/${first.body._id}`, token, { status });
  assert.equal((await decide(staff, "APPROVED")).status, 403);
  const answers = await Promise.all([decide(admin, "APPROVED"), decide(admin, "REJECTED")]);
  assert.deepEqual(answers.map((answer) => answer.status).sort(), [200, 409]);
  assert.equal((await call("DELETE", `/leaves/${first.body._id}`, staff)).status, 404);
  assert.equal((await call("GET", "/leaves", staff)).body.leaves.length, 2);
});

test("changes are written down with the old and the new value", async () => {
  await call("PUT", `/employees/${asha._id}`, admin, { salary: 600, email: "asha.rao@example.com" });
  const { entries } = (await call("GET", "/log", admin)).body;
  assert.equal(entries[0].action, "Changed an employee");
  assert.deepEqual(entries[0].changes.find((change) => change.field === "salary"), { field: "salary", from: "500", to: "600" });
  assert.equal((await call("POST", "/auth/login", null, { email: "asha.rao@example.com", password: "another password" })).status, 200);
});

test("an admin cannot lock everybody out", async () => {
  const me = (await call("GET", "/auth/me", admin)).body;
  assert.equal((await call("PUT", `/users/${me._id}`, admin, { role: "STAFF" })).status, 400);
  assert.equal((await call("DELETE", `/users/${me._id}`, admin)).status, 400);
});

test("somebody who left is signed out and cannot come back in", async () => {
  await call("DELETE", `/employees/${asha._id}`, admin);
  assert.equal((await call("GET", "/auth/me", staff)).status, 401);
  assert.equal((await call("POST", "/auth/login", null, { email: "asha.rao@example.com", password: "another password" })).status, 401);
});

test("objects in place of texts and guessing are refused", async () => {
  assert.equal((await call("POST", "/auth/login", null, { email: { $ne: null }, password: { $ne: null } })).status, 401);
  const guess = () => call("POST", "/auth/login", null, { email: "boss@example.com", password: "guess" });
  for (let i = 0; i < 5; i++) assert.equal((await guess()).status, 401);
  assert.equal((await guess()).status, 429);
});

test("signing out ends the session", async () => {
  assert.equal((await call("POST", "/auth/logout", admin)).status, 204);
  assert.equal((await call("GET", "/auth/me", admin)).status, 401);
});
