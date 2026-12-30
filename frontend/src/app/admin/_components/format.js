import { useSyncExternalStore } from "react";

const pad = (n) => String(n).padStart(2, "0");
export const money = (value) => `${Number(value ?? 0).toLocaleString("vi-VN")} đ`;
export const date = (value) => {
  if (!value) return "–";
  const d = new Date(value);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const dateTime = (value) => {
  if (!value) return "–";
  const d = new Date(value);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}, ${date(d)}`;
};

// Khoảng thời gian gọn: "3 ngày", "5 giờ", "12 phút"
export const span = (ms) => {
  const minutes = Math.max(0, Math.floor(ms / 60000));
  if (minutes >= 1440) return `${Math.floor(minutes / 1440)} ngày`;
  if (minutes >= 60) return `${Math.floor(minutes / 60)} giờ`;
  return `${minutes} phút`;
};

// Bỏ dấu để tìm "nguyen" ra "Nguyễn", và để tạo slug
export const plain = (text = "") => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
export const matches = (query, ...fields) => !query.trim() || fields.some((field) => field && plain(String(field)).includes(plain(query.trim())));
export const slugify = (text) => plain(text).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const sum = (list, key) => list.reduce((total, item) => total + (item[key] ?? 0), 0);
export const byTime = (key, dir = 1) => (a, b) => dir * (new Date(a[key] ?? 0) - new Date(b[key] ?? 0));

// Giờ hiện tại, cập nhật mỗi 30 giây. Trên server trả 0 để không lệch lúc hydrate.
let current = 0;
const subscribe = (notify) => {
  const tick = () => {
    current = Date.now();
    notify();
  };
  const id = setInterval(tick, 30000);
  return () => clearInterval(id);
};
const read = () => (current ||= Date.now());
export const useNow = () => useSyncExternalStore(subscribe, read, () => 0);
