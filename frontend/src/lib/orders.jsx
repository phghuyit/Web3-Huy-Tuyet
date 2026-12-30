"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as bookingApi from "@/lib/api/bookingApi";
import { useSession } from "@/lib/session";

const Ctx = createContext(null);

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

export const serviceStart = (order) => {
  if (order?.serviceStartAt) return new Date(order.serviceStartAt);
  if (!order?.lines?.length) return new Date();
  return new Date(Math.min(...order.lines.map((line) => lineStart(line).getTime())));
};

export const responseDeadline = (order) => {
  if (order?.sitterResponseDeadline) return new Date(order.sitterResponseDeadline);
  return new Date(Math.min(new Date(order.createdAt).getTime() + 24 * H, serviceStart(order).getTime()));
};

export const paymentExpiresAt = (order) => {
  if (order?.paymentExpiresAt) return new Date(order.paymentExpiresAt);
  return new Date(Math.min(new Date(order.acceptedAt).getTime() + 12 * H, serviceStart(order).getTime() - 2 * H));
};

export const freeCancelUntil = (order) => {
  if (order?.freeCancelUntil) return new Date(order.freeCancelUntil);
  const start = serviceStart(order).getTime();
  return new Date(Math.min(start, Math.max(start - 24 * H, new Date(order.confirmedAt).getTime() + 30 * 60 * 1000)));
};

export function effectiveStatus(order, now = Date.now()) {
  if (order.status === "PENDING_SITTER" && now > responseDeadline(order).getTime()) return "EXPIRED";
  if (order.status === "AWAITING_PAYMENT" && now > paymentExpiresAt(order).getTime()) return "EXPIRED";
  return order.status;
}

const pad = (n) => String(n).padStart(2, "0");
export const fmtDate = (value) => {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const fmtDateTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}, ${fmtDate(d)}`;
};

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

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

export function OrdersProvider({ children }) {
  const { user, ready: sessionReady } = useSession();
  const [orders, setOrders] = useState([]);
  const [ready, setReady] = useState(false);

  const upsert = useCallback((updated) => {
    if (!updated) return updated;
    setOrders((prev) => {
      const exists = prev.some((item) => item.id === updated.id);
      return exists ? prev.map((item) => (item.id === updated.id ? updated : item)) : [updated, ...prev];
    });
    return updated;
  }, []);

  const reloadOrders = useCallback(async () => {
    if (!user?.id) {
      setOrders([]);
      setReady(true);
      return [];
    }
    try {
      const list = await bookingApi.getMyBookings();
      setOrders(list);
      return list;
    } catch {
      setOrders([]);
      return [];
    } finally {
      setReady(true);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!sessionReady) return;
    setReady(false);
    reloadOrders();
  }, [sessionReady, reloadOrders]);

  const createOrder = useCallback(
    async (payload) => {
      const created = await bookingApi.createBooking(payload);
      return upsert(created);
    },
    [upsert],
  );

  const fetchOrderById = useCallback(
    async (id) => {
      const found = await bookingApi.getBookingById(id);
      return upsert(found);
    },
    [upsert],
  );

  const acceptOrder = useCallback(async (id) => upsert(await bookingApi.acceptBooking(id)), [upsert]);
  const rejectOrder = useCallback(async (id, reason) => upsert(await bookingApi.rejectBooking(id, reason)), [upsert]);
  const cancelOrder = useCallback(async (id, reason) => upsert(await bookingApi.cancelBooking(id, reason)), [upsert]);
  const confirmOrder = useCallback(async (id) => upsert(await bookingApi.confirmBooking(id)), [upsert]);
  const startOrder = useCallback(async (id) => upsert(await bookingApi.startBooking(id)), [upsert]);
  const completeOrder = useCallback(async (id) => upsert(await bookingApi.completeBooking(id)), [upsert]);

  const moveOrder = useCallback(
    async (id, status, _label, extra = {}) => {
      if (status === "AWAITING_PAYMENT") return acceptOrder(id);
      if (status === "REJECTED") return rejectOrder(id, extra.cancelReason);
      if (status === "CONFIRMED") return confirmOrder(id);
      if (status === "IN_PROGRESS") return startOrder(id);
      if (status === "COMPLETED") return completeOrder(id);
      if (status === "CANCELLED") return cancelOrder(id, extra.cancelReason);
      return null;
    },
    [acceptOrder, rejectOrder, confirmOrder, startOrder, completeOrder, cancelOrder],
  );

  const value = useMemo(
    () => ({
      orders,
      ready,
      reloadOrders,
      fetchOrderById,
      createOrder,
      acceptOrder,
      rejectOrder,
      cancelOrder,
      confirmOrder,
      startOrder,
      completeOrder,
      moveOrder,
    }),
    [orders, ready, reloadOrders, fetchOrderById, createOrder, acceptOrder, rejectOrder, cancelOrder, confirmOrder, startOrder, completeOrder, moveOrder],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useOrders = () => useContext(Ctx);
