import axios from "axios";
import { readToken, saveToken } from "./session";

// Older settings end with /employees, so that part is removed here.
// A build is served by the API itself and needs no address at all.
const address = import.meta.env.REACT_APP_API_URL || (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");
const ROOT = address.replace(/\/employees\/?$/, "").replace(/\/$/, "");

function create(baseURL) {
  const client = axios.create({ baseURL });
  client.interceptors.request.use((config) => {
    const token = readToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  client.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 401 && readToken()) {
      saveToken(null);
      window.dispatchEvent(new Event("signed-out"));
    }
    return Promise.reject(error);
  });
  return client;
}

export const server = create(ROOT);
export const problemOf = (error, fallback = "The server could not be reached") => error.response?.data?.error ?? fallback;
export default create(`${ROOT}/employees`);
