"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { MOCK_SITTER_NOTIFICATIONS } from "@/lib/mock/sitter";

// Thông báo của bảo mẫu, dùng chung cho chuông trên header và khối "Thông báo gần đây" ở trang Tổng quan,
// để đánh dấu đã đọc ở chỗ này thì chỗ kia cũng cập nhật.
// TODO (nối backend): tải từ notification-service (GET /api/notification/getNotifications),
// đánh dấu đã đọc bằng PUT /api/notification/updateNotification/{id}.
// Mỗi phần tử: { id, type, text, href, at (ISO), read }

export const NOTIFICATION_ICONS = {
  NEW_BOOKING: "inbox",
  MESSAGE: "chat",
  UPCOMING: "clock",
  REVIEW: "star",
  PAID: "check",
  PAYOUT: "wallet",
  CANCELLED: "close",
};

export const NOTIFICATION_TONES = {
  NEW_BOOKING: "bg-peach",
  MESSAGE: "bg-lilac",
  UPCOMING: "bg-mint",
  REVIEW: "bg-pink",
  PAID: "bg-mint",
  PAYOUT: "bg-lilac",
  CANCELLED: "bg-[#f3e1de]",
};

// "12 phút trước", "3 giờ trước", "2 ngày trước"
export function timeAgo(iso, now = Date.now()) {
  const minutes = Math.max(1, Math.round((now - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return `${Math.round(hours / 24)} ngày trước`;
}

const NotificationsContext = createContext(null);

export function SitterNotificationsProvider({ children }) {
  const [items, setItems] = useState(MOCK_SITTER_NOTIFICATIONS);

  // Không truyền id = đánh dấu tất cả
  const markRead = useCallback((id) => setItems((prev) => prev.map((item) => (id === undefined || item.id === id ? { ...item, read: true } : item))), []);

  const value = useMemo(() => ({ items, unread: items.filter((item) => !item.read).length, markRead }), [items, markRead]);
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useSitterNotifications() {
  const value = useContext(NotificationsContext);
  if (!value) throw new Error("useSitterNotifications phải nằm trong SitterNotificationsProvider");
  return value;
}
