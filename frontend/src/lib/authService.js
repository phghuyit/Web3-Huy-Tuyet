import apiClient, { clearAccessToken, setAccessToken } from "./apiClient.js";

export function normalizeUser(raw) {
  if (!raw) return null;
  return {
    id: raw.id,
    email: raw.email,
    fullName: raw.fullName,
    name: raw.fullName,
    avatarUrl: raw.avatarUrl ?? null,
    avatar: raw.avatarUrl ?? null,
    phone: raw.phone ?? "",
    roles: raw.roles ?? [],
    status: raw.status,
  };
}

export async function login({ email, password }) {
  const data = await apiClient.post("/api/identity/auth/login", { email, password });
  if (!data?.authenticated || !data?.token) {
    throw new Error("Đăng nhập không thành công.");
  }
  setAccessToken(data.token);
  return data;
}

export async function register({ fullName, email, password, phone }) {
  const payload = { fullName, email, password };
  if (phone?.trim()) payload.phone = phone.trim();
  const data = await apiClient.post("/api/identity/user/register", payload);
  return normalizeUser(data);
}

export async function getMyInfo() {
  const data = await apiClient.get("/api/identity/user/my-info");
  return normalizeUser(data);
}

export async function introspect(token) {
  return apiClient.post("/api/identity/auth/introspect", { token });
}

export function logout() {
  clearAccessToken();
}
