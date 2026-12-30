"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getAccessToken, onUnauthorized } from "./api/apiClient";
import * as authApi from "./api/authApi";

// Hằng số tương thích với giao diện hiện có; dữ liệu sitterStatus/mode tạm giữ localStorage cho tới khi nối API hồ sơ sitter.
export const DEMO_ACCOUNT = { name: "Minh Anh", email: "minhanh@example.com", password: "12345678" };

// Lấy tên hiển thị từ email: email mẫu -> "Minh Anh", còn lại lấy phần trước @ viết hoa chữ đầu
export const nameFromEmail = (email) => {
  if (email.trim().toLowerCase() === DEMO_ACCOUNT.email) return DEMO_ACCOUNT.name;
  const local = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "";
};

const SITTERS_KEY = "pawmew-mock-sitters"; // { [email]: "PENDING" | "VERIFIED" } giữ cả khi đăng xuất, tách riêng từng tài khoản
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
  const [sitters, setSitters] = useState({});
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
      setSitters(read(SITTERS_KEY));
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
  // NONE | PENDING | VERIFIED (khớp sitter_profiles.kyc_status) của tài khoản đang đăng nhập
  const sitterStatus = hasSitterRole(user) ? "VERIFIED" : (id && sitters[id]) || "NONE";

  const login = useCallback(async ({ email, password }) => {
    await authApi.login({ email: email.trim(), password });
    const profile = await authApi.getMyInfo();
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(async ({ fullName, email, password, phone }) => {
    const cleanEmail = email.trim();
    await authApi.register({ fullName: fullName.trim(), email: cleanEmail, password, phone });
    return login({ email: cleanEmail, password });
  }, [login]);

  // shortcut: cập nhật hồ sơ tạm trên state client cho tới khi backend có API update my-info
  const updateProfile = useCallback((changes) => {
    setUser((prev) => (prev ? { ...prev, ...changes } : prev));
  }, []);

  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
  }, []);

  // Dùng cập nhật dạng hàm để hàm này không đổi mỗi lần state đổi (tránh vòng lặp trong useEffect)
  const setSitterStatus = useCallback(
    (status) => {
      setSitters((prev) => {
        if (prev[id] === status) return prev;
        const next = { ...prev, [id]: status };
        localStorage.setItem(SITTERS_KEY, JSON.stringify(next));
        return next;
      });
    },
    [id],
  );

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

  const isSitter = sitterStatus === "VERIFIED";
  const isAdmin = hasAdminRole(user);
  const value = useMemo(
    () => ({
      user,
      ready,
      sitterStatus,
      isSitter,
      isAdmin,
      mode: isSitter ? (modes[id] ?? "customer") : "customer",
      login,
      register,
      logout,
      updateProfile,
      submitSitter: () => setSitterStatus("PENDING"),
      approveSitter: () => setSitterStatus("VERIFIED"), // GIẢ LẬP Admin duyệt, bỏ khi có API thật
      setMode,
    }),
    [user, ready, sitterStatus, isSitter, isAdmin, modes, id, login, register, logout, updateProfile, setSitterStatus, setMode],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);
