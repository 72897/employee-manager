const DAY = 86_400_000;
const isDay = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;

/** Counts Monday to Friday. Days are texts such as "2026-03-25", so time zones cannot move them. */
function workDays(from, to) {
  let count = 0;
  for (let time = Date.parse(from); time <= Date.parse(to); time += DAY) {
    if (![0, 6].includes(new Date(time).getUTCDay())) count++;
  }
  return count;
}

function leaveProblem(from, to) {
  if (!isDay(from) || !isDay(to)) return "Choose the first and the last day";
  if (to < from) return "The last day is before the first day";
  if (from.slice(0, 4) !== to.slice(0, 4)) return "Make one request for each year";
  if (workDays(from, to) === 0) return "There is no working day in this time";
  return "";
}

module.exports = { workDays, leaveProblem };
