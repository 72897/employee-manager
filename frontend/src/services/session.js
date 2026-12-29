const KEY = "staff-token";

export const readToken = (storage = localStorage) => storage.getItem(KEY);

export function saveToken(token, storage = localStorage) {
  if (token) storage.setItem(KEY, token);
  else storage.removeItem(KEY);
}

export const VIEWS = {
  ADMIN: ["employees", "analytics", "leave", "logins", "log", "password"],
  STAFF: ["profile", "directory", "leave", "password"],
};

/** An admin who is also an employee gets a profile and can ask for leave too. */
export const viewsOf = (user) =>
  user.role === "ADMIN" && user.employee ? [...VIEWS.ADMIN.slice(0, -1), "profile", "password"] : VIEWS[user.role];
