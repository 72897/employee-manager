const { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } = require("crypto");
const { promisify } = require("util");

const derive = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await derive(password, salt, 64)).toString("hex")}`;
}

// An unknown user costs the same time as a wrong password, so nobody can find out which emails exist
const NOBODY = `${"0".repeat(32)}:${"0".repeat(128)}`;

async function checkPassword(password, stored = NOBODY) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(await derive(password, salt, 64), Buffer.from(hash, "hex"));
}

const newToken = () => randomBytes(32).toString("hex");

// Only the hash is stored: somebody who reads the database cannot use the sessions in it
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

// Without letters and digits that look alike, because people copy it by hand
const LETTERS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
const temporaryPassword = () => Array.from({ length: 12 }, () => LETTERS[randomInt(LETTERS.length)]).join("");

function passwordProblem(password) {
  if (typeof password !== "string" || password.length < 10) return "Use at least 10 characters";
  if (password.length > 200) return "Use at most 200 characters";
  if (new Set(password).size < 5) return "This password is too easy to guess";
  return "";
}

/** Slows down guessing: after `most` failures the key is blocked for a while. */
function createLimiter(most = 5, wait = 15 * 60_000, now = Date.now) {
  const failures = new Map();
  const entry = (key) => {
    const found = failures.get(key);
    if (found && found.until <= now()) failures.delete(key);
    return failures.get(key);
  };
  return {
    blocked: (key) => (entry(key)?.count ?? 0) >= most,
    fail(key) {
      if (failures.size > 10_000) for (const old of failures.keys()) entry(old);
      failures.set(key, { count: (entry(key)?.count ?? 0) + 1, until: now() + wait });
    },
    clear: (key) => failures.delete(key),
  };
}

module.exports = { hashPassword, checkPassword, newToken, hashToken, temporaryPassword, passwordProblem, createLimiter };
