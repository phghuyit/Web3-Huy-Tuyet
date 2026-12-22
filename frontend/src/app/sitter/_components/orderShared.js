import { SERVICE_LABELS } from "@/lib/mock/sitters";

// Trạng thái đơn nhìn từ phía bảo mẫu (khớp BookingStatus của booking-service)
export const ORDER_STATUS = {
  PENDING_SITTER: { label: "Chờ phản hồi", icon: "clock", chip: "bg-peach text-[#8a4a2b]" },
  AWAITING_PAYMENT: { label: "Chờ thanh toán", icon: "wallet", chip: "bg-pink text-[#8c3a5b]" },
  CONFIRMED: { label: "Sắp tới", icon: "calendar", chip: "bg-lilac text-grape" },
  IN_PROGRESS: { label: "Đang chăm sóc", icon: "heart", chip: "bg-mint text-[#2f5d27]" },
  COMPLETED: { label: "Hoàn thành", icon: "check", chip: "bg-[#e3f1de] text-[#2f5d27]" },
  REJECTED: { label: "Bạn đã từ chối", icon: "close", chip: "bg-[#ece6e1] text-cocoa" },
  EXPIRED: { label: "Quá hạn phản hồi", icon: "clock", chip: "bg-[#ece6e1] text-cocoa" },
  CANCELLED: { label: "Khách đã hủy", icon: "close", chip: "bg-[#ece6e1] text-cocoa" },
};

// Tab lọc theo trạng thái
export const ORDER_TABS = [
  { id: "PENDING", label: "Chờ phản hồi", statuses: ["PENDING_SITTER"] },
  { id: "AWAITING", label: "Chờ thanh toán", statuses: ["AWAITING_PAYMENT"] },
  { id: "CONFIRMED", label: "Sắp tới", statuses: ["CONFIRMED"] },
  { id: "IN_PROGRESS", label: "Đang chăm sóc", statuses: ["IN_PROGRESS"] },
  { id: "COMPLETED", label: "Hoàn thành", statuses: ["COMPLETED"] },
  { id: "CLOSED", label: "Đã hủy", statuses: ["REJECTED", "EXPIRED", "CANCELLED"] },
];

export const URGENT_MS = 60 * 60 * 1000; // dưới 1 giờ: tô màu cảnh báo
export const SOON_MS = 2 * 60 * 60 * 1000; // dưới 2 giờ: tính là "sắp hết hạn" trên banner

// Đơn chờ phản hồi đã qua hạn thì coi như hết hạn.
// TODO (nối backend): booking-service tự chuyển đơn sang EXPIRED, khi đó bỏ phần suy ra này
export const statusOf = (order, now) =>
  order.status === "PENDING_SITTER" && order.deadline && new Date(order.deadline).getTime() <= now ? "EXPIRED" : order.status;

const pad = (n) => String(n).padStart(2, "0");
export const fmtDay = (iso) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
};
export const fmtTime = (iso) => {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Lưu trú, Tắm: bé tới nhà bảo mẫu. Dắt dạo, Ghé thăm: bảo mẫu tới nhà khách
export const AT_SITTER_HOME = ["BOARDING", "GROOMING"];
export const orderPlace = (order) => (AT_SITTER_HOME.includes(order.service) ? "Tại nhà bạn" : `Nhà khách · ${order.district}`);

// "24/12 → 26/12" hoặc "23/12 · 17:00 – 17:45"
export const orderDates = (order) =>
  order.service === "BOARDING" ? `${fmtDay(order.start)} → ${fmtDay(order.end)}` : `${fmtDay(order.start)} · ${fmtTime(order.start)} – ${fmtTime(order.end)}`;

export const orderUnits = (order) => `${order.units} ${order.service === "BOARDING" ? "đêm" : "lượt"}`;

export const orderTitle = (order) => `${SERVICE_LABELS[order.service]} · Bé ${order.pet.name}`;

// "Còn 4 giờ 59 phút" / "Còn 45 phút" / "Đã quá hạn"
export function timeLeft(iso, now) {
  const minutes = Math.ceil((new Date(iso).getTime() - now) / 60000);
  if (minutes <= 0) return "Đã quá hạn";
  if (minutes < 60) return `Còn ${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  return `Còn ${hours} giờ${minutes % 60 ? ` ${minutes % 60} phút` : ""}`;
}

// Tab của trang Đơn nhận được chứa trạng thái này (để dẫn link /sitter/requests?tab=...)
export const tabOfStatus = (status) => ORDER_TABS.find((tab) => tab.statuses.includes(status))?.id ?? "PENDING";
