const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5041/api";

function getToken() {
  try {
    return JSON.parse(localStorage.getItem("auth"))?.token;
  } catch {
    return null;
  }
}

async function readError(res) {
  try {
    const body = await res.json();
    if (body.errors) return Object.values(body.errors).flat().join(" ");
    return body.message || body.title || `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

async function request(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new Error("Cannot reach the API. Is it running, and is CORS enabled?");
  }

  if (res.status === 401 && token && !path.startsWith("/auth")) {
    localStorage.removeItem("auth");
    window.location.assign("/login");
    throw new Error("Session expired. Please log in again.");
  }

  if (!res.ok) throw new Error(await readError(res));

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const post = (path, data) =>
  request(path, { method: "POST", body: JSON.stringify(data) });

export const authApi = {
  login: (email, password) => post("/auth/login", { email, password }),
  signup: (data) => post("/auth/signup", data),
  forgotPassword: (email, newPassword) =>
    post("/auth/forgot-password", { email, newPassword }),
};

export const api = (resource) => ({
  getAll: () => request(`/${resource}`),
  getById: (id) => request(`/${resource}/${id}`),
  create: (data) => post(`/${resource}`, data),
  update: (id, data) =>
    request(`/${resource}/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (id) => request(`/${resource}/${id}`, { method: "DELETE" }),
});