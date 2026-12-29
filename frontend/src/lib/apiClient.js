import axios from "axios";

// shortcut: lưu JWT ở localStorage, chuyển sang HttpOnly Cookie khi backend hỗ trợ
const TOKEN_KEY = "pawmew_access_token";
const isBrowser = () => typeof window !== "undefined";

export function getAccessToken() {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token) {
  if (!isBrowser() || !token) return;
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // trình duyệt chặn storage
  }
}

export function clearAccessToken() {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // trình duyệt chặn storage
  }
}

const unauthorizedListeners = new Set();
export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

const ERROR_MESSAGES = {
  1002: "Dữ liệu nhập vào chưa hợp lệ.",
  1003: "Email hoặc mật khẩu không đúng.",
  1004: "Bạn không có quyền thực hiện thao tác này.",
  1005: "Email hoặc số điện thoại đã được sử dụng.",
  1006: "Không tìm thấy tài khoản.",
  1007: "Tài khoản đang bị khóa hoặc chưa kích hoạt.",
  1008: "Mật khẩu vượt quá 72 ký tự.",
  1010: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
  9999: "Hệ thống đang gặp sự cố, vui lòng thử lại sau.",
};

export function extractError(err) {
  const status = err?.response?.status ?? null;
  const data = err?.response?.data ?? err?.data;
  const code = typeof data?.code === "number" ? data.code : null;
  const message =
    (code && ERROR_MESSAGES[code]) ||
    data?.message ||
    (status === 401
      ? ERROR_MESSAGES[1003]
      : err?.request
        ? "Không thể kết nối máy chủ. Vui lòng kiểm tra lại mạng hoặc backend."
        : err?.message || "Đã có lỗi xảy ra, vui lòng thử lại.");
  const error = new Error(message);
  error.code = code;
  error.status = status;
  return error;
}

const notifyUnauthorized = () => {
  if (!getAccessToken()) return;
  clearAccessToken();
  unauthorizedListeners.forEach((fn) => fn());
};

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body.code === "number") {
      if (body.code === 1000) return body.result;
      if (body.code === 1010) notifyUnauthorized();
      return Promise.reject(extractError({ response: { status: response.status, data: body } }));
    }
    return body;
  },
  (error) => {
    const status = error?.response?.status;
    const code = error?.response?.data?.code;
    const isLogin = error?.config?.url?.includes("/auth/login");
    if ((status === 401 || code === 1010) && !isLogin) notifyUnauthorized();
    return Promise.reject(extractError(error));
  },
);

export default apiClient;
