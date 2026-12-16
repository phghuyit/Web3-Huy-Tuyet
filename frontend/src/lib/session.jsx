"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// PHIÊN ĐĂNG NHẬP GIẢ (localStorage) để dựng giao diện. Thay bằng JWT/API thật sau.
export const DEMO_ACCOUNT = { name: "Minh Anh", email: "minhanh@example.com", password: "12345678" };

// Lấy tên hiển thị từ email: email mẫu -> "Minh Anh", còn lại lấy phần trước @ viết hoa chữ đầu
export const nameFromEmail = (email) => {
  if (email.trim().toLowerCase() === DEMO_ACCOUNT.email) return DEMO_ACCOUNT.name;
  const local = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "";
};

const KEY = "pawmew-mock-session";
const SITTERS_KEY = "pawmew-mock-sitters"; // { [email]: "PENDING" | "VERIFIED" } giữ cả khi đăng xuất, tách riêng từng tài khoản
const PROFILES_KEY = "pawmew-mock-profiles"; // { [email]: { name, phone, joinedAt } } thông tin hồ sơ giữ cả khi đăng xuất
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

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sitters, setSitters] = useState({});
  const [modes, setModes] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setUser(JSON.parse(localStorage.getItem(KEY)) ?? null);
    } catch {
      setUser(null);
    }
    setSitters(read(SITTERS_KEY));
    setModes(read(MODES_KEY));
    setReady(true);
  }, []);

  const id = idOf(user);
  // NONE | PENDING | VERIFIED (khớp sitter_profiles.kyc_status) của tài khoản đang đăng nhập
  const sitterStatus = (id && sitters[id]) || "NONE";

  // Đăng nhập: ghép với hồ sơ đã lưu của email này (tên đã sửa, số điện thoại), lần đầu thì ghi ngày tham gia
  const login = useCallback(({ name, email }) => {
    const key = email.toLowerCase();
    const profiles = read(PROFILES_KEY);
    const saved = profiles[key] ?? { joinedAt: new Date().toISOString() };
    profiles[key] = { ...saved, name: saved.name ?? name };
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    const next = { ...profiles[key], email };
    setUser(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  // Cập nhật hồ sơ của tài khoản đang đăng nhập (chỉ ghi các trường được truyền vào):
  // name, phone, avatar, address, district, province, emergencyName, emergencyPhone, bankName, bankAccount, bankHolder
  const updateProfile = useCallback((changes) => {
    setUser((prev) => {
      if (!prev) return prev;
      const key = prev.email.toLowerCase();
      const profiles = read(PROFILES_KEY);
      const joinedAt = prev.joinedAt ?? profiles[key]?.joinedAt ?? new Date().toISOString();
      profiles[key] = { ...(profiles[key] ?? {}), joinedAt, ...changes };
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
      const next = { ...prev, ...changes, joinedAt };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(KEY);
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
  const value = useMemo(
    () => ({
      user,
      ready,
      sitterStatus,
      isSitter,
      mode: isSitter ? (modes[id] ?? "customer") : "customer",
      login,
      logout,
      updateProfile,
      submitSitter: () => setSitterStatus("PENDING"),
      approveSitter: () => setSitterStatus("VERIFIED"), // GIẢ LẬP Admin duyệt, bỏ khi có API thật
      setMode,
    }),
    [user, ready, sitterStatus, isSitter, modes, id, login, logout, updateProfile, setSitterStatus, setMode],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);
