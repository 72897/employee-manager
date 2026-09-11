const KEY = "employee-sort";
const START = { key: "name", direction: 1 };

/** A column that does not exist any more, or a damaged value, gives the normal order. */
export function readSort(keys, storage = localStorage) {
  try {
    const { key, direction } = JSON.parse(storage.getItem(KEY));
    return keys.includes(key) && Math.abs(direction) === 1 ? { key, direction } : START;
  } catch {
    return START;
  }
}

export const saveSort = (sort, storage = localStorage) => storage.setItem(KEY, JSON.stringify(sort));
