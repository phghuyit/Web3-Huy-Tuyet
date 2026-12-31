"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getAccessToken, onUnauthorized } from "./api/apiClient";
import * as authApi from "./api/authApi";

// Hằng số tương thích với giao diện hiện có; chế độ Khách/Bảo mẫu đang dùng giữ ở localStorage.
export const DEMO_ACCOUNT = { name: "Minh Anh", email: "minhanh@example.com", password: "12345678" };

// Lấy tên hiển thị từ email: email mẫu -> "Minh Anh", còn lại lấy phần trước @ viết hoa chữ đầu
export const nameFromEmail = (email) => {
  if (email.trim().toLowerCase() === DEMO_ACCOUNT.email) return DEMO_ACCOUNT.name;
  const local = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "";
};

const MODES_KEY = "pawmew-mock-modes"; // { [email]: "customer" | "sitter" } chế độ đang dùng lần trước
const Ctx = createContext(null);

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
};
const idOf = (user) => (user?.email ?? user?.name ?? "").toLowerCase();
const hasSitterRole = (user) =>
  Array.isArray(user?.roles) && user.roles.some((r) => (typeof r === "string" ? r : r?.name) === "PET_SITTER");
export const hasAdminRole = (user) =>
  Array.isArray(user?.roles) && user.roles.some((r) => (typeof r === "string" ? r : r?.name) === "ADMIN");

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [modes, setModes] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const unsubscribe = onUnauthorized(() => setUser(null));

    const restore = async () => {
      const token = getAccessToken();
      let profile = null;
      if (token) {
        try {
          profile = await authApi.getMyInfo();
        } catch {
          authApi.logout();
        }
      } else {
        await Promise.resolve();
      }
      if (!active) return;
      setModes(read(MODES_KEY));
      setUser(profile);
      setReady(true);
    };
    restore();

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const id = idOf(user);

  const login = useCallback(async ({ email, password }) => {
    await authApi.login({ email: email.trim(), password });
    const profile = await authApi.getMyInfo();
    setUser(profile);
    return profile;
  }, []);

  // Chỉ tạo tài khoản, không tự đăng nhập: người dùng đăng nhập lại ở trang /login
  const register = useCallback(
    ({ fullName, email, password, phone }) => authApi.register({ fullName: fullName.trim(), email: email.trim(), password, phone }),
    [],
  );

  // shortcut: cập nhật hồ sơ tạm trên state client cho tới khi backend có API update my-info
  const updateProfile = useCallback((changes) => {
    setUser((prev) => (prev ? { ...prev, ...changes } : prev));
  }, []);

  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
  }, []);

  // Lấy lại thông tin và vai trò, dùng khi admin vừa duyệt hồ sơ bảo mẫu
  const refreshUser = useCallback(async () => setUser(await authApi.getMyInfo()), []);

  // Dùng cập nhật dạng hàm để hàm này không đổi mỗi lần state đổi (tránh vòng lặp trong useEffect)

  const setMode = useCallback(
    (mode) => {
      setModes((prev) => {
        if (prev[id] === mode) return prev;
        const next = { ...prev, [id]: mode };
        localStorage.setItem(MODES_KEY, JSON.stringify(next));
        return next;
      });
    },
    [id],
  );

  const isSitter = hasSitterRole(user);
  const isAdmin = hasAdminRole(user);
  const value = useMemo(
    () => ({
      user,
      ready,
      isSitter,
      isAdmin,
      mode: isSitter ? (modes[id] ?? "customer") : "customer",
      login,
      register,
      logout,
      updateProfile,
      refreshUser,
      setMode,
    }),
    [user, ready, isSitter, isAdmin, modes, id, login, register, logout, updateProfile, refreshUser, setMode],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);
