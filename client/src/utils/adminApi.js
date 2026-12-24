// Talking to the backend as a logged-in admin.
//
// The login token is kept in sessionStorage: it is wiped when the tab closes
// and is never written to a file or sent anywhere except our own API.
import axios from "axios";

const TOKEN_KEY = "guruguru_admin_token";
export const UNAUTHORIZED_EVENT = "admin:unauthorized";

const client = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000",
  timeout: 15000,
});

export function getToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage unavailable: the admin simply has to log in again next time */
  }
}

export function clearToken() {
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* nothing to clear */
  }
}

// Attach the token to every request
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server says "not logged in" (expired or invalid token), end the session
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    if (status === 401 && !url.includes("/auth/login")) {
      clearToken();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  }
);

export const apiLogin = async (email, password) => (await client.post("/auth/login", { email, password })).data;
export const fetchMe = async () => (await client.get("/auth/me")).data;

export const listItems = async (path) => (await client.get(path)).data;
export const createItem = async (path, data) => (await client.post(path, data)).data;
export const updateItem = async (path, id, data) => (await client.put(`${path}/${id}`, data)).data;
export const deleteItem = async (path, id) => {
  await client.delete(`${path}/${id}`);
};
