/** Whole months between two dates. The days are compared too: 31 Jan to 28 Feb is not a full month. */
export function monthsBetween(from, to = new Date()) {
  const [a, b] = [new Date(from), new Date(to)];
  return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0);
}

export function tenure(joinedOn, now = new Date()) {
  if (!joinedOn) return "-";
  const months = monthsBetween(joinedOn, now);
  if (months < 0) return "Starts soon";
  if (months === 0) return "New";
  return [[Math.floor(months / 12), "y"], [months % 12, "m"]].filter(([n]) => n).map(([n, unit]) => `${n} ${unit}`).join(" ");
}

/** People who complete another year within the next days, the closest first. */
export function anniversaries(employees, now = new Date(), days = 30) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return employees
    .filter((person) => person.joinedOn)
    .map((person) => {
      const joined = new Date(person.joinedOn);
      const date = new Date(today.getFullYear(), joined.getMonth(), joined.getDate());
      if (date < today) date.setFullYear(date.getFullYear() + 1);
      return { person, date, years: date.getFullYear() - joined.getFullYear(), left: Math.round((date - today) / 86_400_000) };
    })
    .filter(({ years, left }) => years > 0 && left <= days)
    .sort((a, b) => a.left - b.left);
}

/** The median says more than the average when a few salaries are very high. */
export function median(numbers) {
  if (numbers.length === 0) return 0;
  const sorted = numbers.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** An empty limit means no limit. The inputs give texts, so "0" is a real limit and "" is not. */
export const inRange = (value, { min = "", max = "" }) =>
  (min === "" || value >= Number(min)) && (max === "" || value <= Number(max));

/** [[2024, 3], [2025, 0], [2026, 5]]. Years without anybody new are kept, so the chart has no jumps. */
export function joinedByYear(employees) {
  const years = employees.filter((person) => person.joinedOn).map((person) => new Date(person.joinedOn).getFullYear());
  if (years.length === 0) return [];
  const first = Math.min(...years);
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, i) => [first + i, years.filter((year) => year === first + i).length]);
}

export const share = (part, total) => (total ? Math.round((part / total) * 100) : 0);
