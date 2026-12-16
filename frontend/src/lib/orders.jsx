"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSession } from "@/lib/session";

// ĐƠN MẪU lưu ở localStorage theo email (thực tế là bảng bookings + booking_details trong booking-service).
// Order: { id: "BK-XXXXXX", sitterId, sitterName, status, createdAt, total, lines: [...], events: [{ label, at }],
//          acceptedAt?, confirmedAt?, paidAt?, startedAt?, completedAt?, cancelReason?, refundBankInfo?, lateCancel? }
// line: { type, date, endDate?, time, units, pets: [{ id, name, animal, photo }], address?, district?, province?, subtotal }
const KEY = "pawmew-mock-orders";
const Ctx = createContext(null);

// Trạng thái khớp Booking.status trong báo cáo nghiệp vụ
export const STATUS = {
  PENDING_SITTER: { label: "Chờ bảo mẫu", color: "bg-peach" },
  AWAITING_PAYMENT: { label: "Chờ thanh toán", color: "bg-pink" },
  CONFIRMED: { label: "Đã xác nhận", color: "bg-lilac" },
  IN_PROGRESS: { label: "Đang chăm sóc", color: "bg-mint" },
  COMPLETED: { label: "Hoàn thành", color: "bg-[#d4f0c9]" },
  REJECTED: { label: "Bảo mẫu từ chối", color: "bg-[#e8e2dd]" },
  EXPIRED: { label: "Hết hạn", color: "bg-[#e8e2dd]" },
  CANCELLED: { label: "Đã hủy", color: "bg-[#e8e2dd]" },
};

export const FILTERS = [
  { id: "ALL", label: "Tất cả", match: () => true },
  { id: "WAITING", label: "Chờ xử lý", match: (s) => s === "PENDING_SITTER" || s === "AWAITING_PAYMENT" },
  { id: "CONFIRMED", label: "Đã xác nhận", match: (s) => s === "CONFIRMED" },
  { id: "IN_PROGRESS", label: "Đang chăm sóc", match: (s) => s === "IN_PROGRESS" },
  { id: "COMPLETED", label: "Hoàn thành", match: (s) => s === "COMPLETED" },
  { id: "CLOSED", label: "Đã hủy", match: (s) => ["REJECTED", "EXPIRED", "CANCELLED"].includes(s) },
];

const H = 3600 * 1000;
const lineStart = (line) => new Date(`${line.date}T${line.time || "09:00"}:00`);

// Giờ bắt đầu dịch vụ sớm nhất trong đơn (service_start_at)
export const serviceStart = (order) => new Date(Math.min(...order.lines.map((line) => lineStart(line).getTime())));

// Hạn bảo mẫu phản hồi (sitter_response_deadline): 24 giờ kể từ lúc khách gửi yêu cầu,
// hoặc tới giờ bắt đầu dịch vụ nếu giờ đó tới sớm hơn (đơn đặt gấp)
export const responseDeadline = (order) => new Date(Math.min(new Date(order.createdAt).getTime() + 24 * H, serviceStart(order).getTime()));

// payment_expires_at = MIN(accepted_at + 12h, service_start_at - 2h)
export const paymentExpiresAt = (order) => new Date(Math.min(new Date(order.acceptedAt).getTime() + 12 * H, serviceStart(order).getTime() - 2 * H));

// free_cancel_until = MIN(service_start_at, GREATEST(service_start_at - 24h, confirmed_at + 30p))
export const freeCancelUntil = (order) => {
  const start = serviceStart(order).getTime();
  return new Date(Math.min(start, Math.max(start - 24 * H, new Date(order.confirmedAt).getTime() + 30 * 60 * 1000)));
};

// Trạng thái thực tế tại thời điểm now: quá hạn phản hồi / quá hạn thanh toán thì coi là EXPIRED
export function effectiveStatus(order, now = Date.now()) {
  if (order.status === "PENDING_SITTER" && now > responseDeadline(order).getTime()) return "EXPIRED";
  if (order.status === "AWAITING_PAYMENT" && now > paymentExpiresAt(order).getTime()) return "EXPIRED";
  return order.status;
}

const pad = (n) => String(n).padStart(2, "0");
export const fmtDate = (value) => {
  const d = value instanceof Date ? value : new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const fmtDateTime = (value) => {
  const d = new Date(value);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}, ${fmtDate(d)}`;
};

// Có cả giây để thấy đang chạy: "1 ngày 3 giờ 25 phút 07 giây" | "9 giờ 25 phút 03 giây" | "12 phút 05 giây"
export function countdown(ms) {
  if (ms <= 0) return "đã hết hạn";
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = pad(s % 60);
  if (d > 0) return `${d} ngày ${h} giờ ${pad(m)} phút ${sec} giây`;
  if (h > 0) return `${h} giờ ${pad(m)} phút ${sec} giây`;
  return `${m} phút ${sec} giây`;
}

// Đồng hồ cập nhật mỗi giây cho các bộ đếm ngược
export function useNow(intervalMs = 1000) {
  // Lấy giờ sau khi tải xong (không gọi Date.now() lúc dựng trang trước)
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

const readAll = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};
const newCode = () => `BK-${Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("")}`;

export function OrdersProvider({ children }) {
  const { user } = useSession();
  const owner = (user?.email ?? "").toLowerCase();
  const [all, setAll] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAll(readAll());
    setReady(true);
  }, []);

  const save = useCallback(
    (update) => {
      setAll((prev) => {
        const next = { ...prev, [owner]: update(prev[owner] ?? []) };
        localStorage.setItem(KEY, JSON.stringify(next));
        return next;
      });
    },
    [owner],
  );

  const createOrder = useCallback(
    (data) => {
      const at = new Date().toISOString();
      const order = { ...data, id: newCode(), status: "PENDING_SITTER", createdAt: at, events: [{ label: "Bạn gửi yêu cầu đặt lịch", at }] };
      save((list) => [order, ...list]);
      return order;
    },
    [save],
  );

  // Đổi trạng thái, ghi thêm một dòng vào lịch sử đơn; extra là các mốc thời gian kèm theo
  const moveOrder = useCallback(
    (id, status, label, extra = {}) => {
      const at = new Date().toISOString();
      save((list) => list.map((order) => (order.id === id ? { ...order, ...extra, status, events: [...order.events, { label, at }] } : order)));
    },
    [save],
  );

  const orders = owner ? (all[owner] ?? []) : [];
  const value = useMemo(() => ({ orders, ready, createOrder, moveOrder }), [orders, ready, createOrder, moveOrder]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useOrders = () => useContext(Ctx);
