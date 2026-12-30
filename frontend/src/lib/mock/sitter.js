// DỮ LIỆU MẪU cho khu bảo mẫu, chỉ để dựng giao diện. Tên khách, mã đơn, số tiền đều là bịa.
// Khi nối backend: đơn chờ + lịch hôm nay lấy từ booking-service, thông báo từ notification-service,
// thu nhập từ payment-service, đánh giá + hồ sơ từ identity-pet-service.

import { petPhoto } from "./photos";
import { MOCK_CONVERSATIONS } from "./sitterMessages";

const MIN = 60 * 1000;
const ago = (minutes) => new Date(Date.now() - minutes * MIN).toISOString();
const later = (minutes) => new Date(Date.now() + minutes * MIN).toISOString();

// Ngày chăm sóc tính theo hôm nay để bộ lọc thời gian luôn có dữ liệu: day(2, "08:00") = 2 ngày nữa lúc 8 giờ
const day = (offset, time = "00:00") => {
  const [h, m] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(h, m, 0, 0);
  date.setDate(date.getDate() + offset);
  return date.toISOString();
};
const dm = (iso) => { const d = new Date(iso); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`; };
const hm = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
// Dòng thời gian ngắn: "24/12 → 26/12 · 2 đêm" hoặc "23/12 lúc 17:00 · 1 lượt"
const whenText = (order) =>
  order.service === "BOARDING" ? `${dm(order.start)} → ${dm(order.end)} · ${order.units} đêm` : `${dm(order.start)} lúc ${hm(order.start)} · ${order.units} lượt`;

// Đơn gửi tới bảo mẫu, đủ các trạng thái Booking.status (xem STATUS trong lib/orders.jsx).
// start / end: thời gian chăm sóc; units: số đêm / số lượt; createdAt: lúc khách đặt; ward: phường/xã của khách
// deadline: hạn bảo mẫu phản hồi (PENDING_SITTER) hoặc hạn khách thanh toán (AWAITING_PAYMENT)
// note: ghi chú của khách về bé; reason: lý do từ chối / hủy; rating: số sao khách chấm
export const MOCK_SITTER_ORDERS = [
  { id: "BK-7C19D2", status: "PENDING_SITTER", customer: "Thu Trang", pet: { name: "Mochi", animal: "cat" }, service: "BOARDING", start: day(2, "14:00"), end: day(4, "10:00"), units: 2, ward: "Phường Nhiêu Lộc", total: 640000, createdAt: ago(15), deadline: later(5 * 60), note: "Bé hơi nhát người lạ, ăn hạt Royal Canin." },
  { id: "BK-2A84F0", status: "PENDING_SITTER", customer: "Hoàng Nam", pet: { name: "Bơ", animal: "dog" }, service: "WALKING", start: day(1, "17:00"), end: day(1, "17:45"), units: 1, ward: "Phường Sài Gòn", total: 90000, createdAt: ago(70), deadline: later(50) },
  { id: "BK-5E31B7", status: "AWAITING_PAYMENT", customer: "Ngọc Hân", pet: { name: "Miu", animal: "cat" }, service: "DROP_IN", start: day(5, "08:00"), end: day(6, "08:45"), units: 2, ward: "Phường Hòa Hưng", total: 160000, createdAt: ago(5 * 60), deadline: later(8 * 60) },
  { id: "BK-4F7A21", status: "CONFIRMED", customer: "Thanh Hà", pet: { name: "Bông", animal: "dog" }, service: "WALKING", start: day(0, "17:30"), end: day(0, "18:15"), units: 1, ward: "Phường Nhiêu Lộc", total: 90000, createdAt: ago(26 * 60), note: "Nhớ đeo rọ mõm khi ra đường." },
  { id: "BK-1D60C9", status: "IN_PROGRESS", customer: "Quốc Bảo", pet: { name: "Lu", animal: "dog" }, service: "BOARDING", start: day(-1, "09:00"), end: day(1, "18:00"), units: 2, ward: "Phường Bình Thạnh", total: 640000, createdAt: ago(3 * 24 * 60) },
  { id: "BK-8B22A4", status: "COMPLETED", customer: "Minh Khoa", pet: { name: "Mướp", animal: "cat" }, service: "GROOMING", start: day(-4, "15:00"), end: day(-4, "16:30"), units: 1, ward: "Phường Nhiêu Lộc", total: 150000, createdAt: ago(6 * 24 * 60), rating: 5 },
  { id: "BK-9C02E8", status: "CANCELLED", customer: "Phương Linh", pet: { name: "Kem", animal: "cat" }, service: "DROP_IN", start: day(-2, "09:00"), end: day(-2, "09:30"), units: 1, ward: "Phường Phú Nhuận", total: 80000, createdAt: ago(4 * 24 * 60), reason: "Khách thay đổi kế hoạch" },
].map((order) => ({ ...order, pet: { ...order.pet, photo: petPhoto(order.pet.name) }, when: whenText(order) }));

// Đơn đang chờ bảo mẫu Chấp nhận / Từ chối
export const MOCK_SITTER_REQUESTS = MOCK_SITTER_ORDERS.filter((order) => order.status === "PENDING_SITTER");

export const MOCK_SITTER_PENDING_COUNT = MOCK_SITTER_REQUESTS.length;

// Lịch chăm sóc hôm nay. status: UPCOMING | IN_PROGRESS | DONE | CANCELLED
// start/end: giờ bắt đầu và kết thúc ca; location: nơi chăm sóc; orderId: đơn gốc (mở chi tiết)
export const MOCK_SITTER_TODAY = [
  { id: "t1", orderId: "BK-5E31B7", start: "08:00", end: "08:45", service: "DROP_IN", pet: { name: "Miu", animal: "cat" }, customer: "Ngọc Hân", location: "Nhà khách · Phường Hòa Hưng", status: "DONE" },
  { id: "t2", orderId: "BK-1D60C9", start: "07:00", end: "21:00", service: "BOARDING", pet: { name: "Lu", animal: "dog" }, customer: "Quốc Bảo", location: "Nhà bạn", status: "IN_PROGRESS", note: "Ngày 2/3 của đợt lưu trú." },
  { id: "t3", orderId: "BK-4F7A21", start: "17:30", end: "18:15", service: "WALKING", pet: { name: "Bông", animal: "dog" }, customer: "Thanh Hà", location: "Nhà khách · Phường Nhiêu Lộc", status: "UPCOMING", note: "Nhớ đeo rọ mõm khi ra đường." },
  { id: "t4", orderId: "BK-9C02E8", start: "19:00", end: "19:30", service: "DROP_IN", pet: { name: "Kem", animal: "cat" }, customer: "Phương Linh", location: "Nhà khách · Phường Phú Nhuận", status: "CANCELLED", note: "Khách hủy: thay đổi kế hoạch." },
].map((item) => ({ ...item, pet: { ...item.pet, photo: petPhoto(item.pet.name) } }));

// Số liệu thẻ thống kê. earningsChange: % so với tháng trước
export const MOCK_SITTER_STATS = {
  upcomingThisWeek: 6,
  petsCared: 64,
  petsCaredThisMonth: 9,
  rating: 4.9,
  reviewCount: 38,
  monthEarnings: 4860000,
  earningsChange: 12,
  completedOrders: 126,
  responseRate: 96, // %
};

// Mức hoàn thiện hồ sơ bảo mẫu
export const MOCK_SITTER_PROFILE_CHECKS = [
  { label: "Xác minh danh tính", done: true, href: "/sitter/profile#kyc" },
  { label: "Thông tin tài khoản nhận thanh toán", done: true, href: "/sitter/earnings" },
  { label: "Chụp lại ảnh không gian bị từ chối", done: false, href: "/sitter/profile#photos" },
  { label: "Bảng giá dịch vụ", done: true, href: "/sitter/profile#services" },
];

// Thông báo gần đây. type: NEW_BOOKING | MESSAGE | UPCOMING | REVIEW | PAID | PAYOUT | CANCELLED
export const MOCK_SITTER_NOTIFICATIONS = [
  { id: "n1", type: "NEW_BOOKING", text: "Thu Trang gửi yêu cầu lưu trú 2 đêm cho bé Mochi.", href: "/sitter/requests", at: ago(15), read: false },
  { id: "n2", type: "MESSAGE", text: "Thanh Hà: \"Chiều nay bé Bông hơi biếng ăn nha bạn.\"", href: "/sitter/messages", at: ago(40), read: false },
  { id: "n3", type: "UPCOMING", text: "Ca dắt dạo bé Bông bắt đầu lúc 17:30 hôm nay.", href: "/sitter/schedule", at: ago(90), read: false },
  { id: "n4", type: "REVIEW", text: "Minh Khoa đánh giá 5 sao cho đơn tắm bé Mướp.", href: "/sitter/reviews", at: ago(60 * 26), read: true },
];

// Số tin nhắn chưa đọc (badge ở mục Tin nhắn)
export const MOCK_SITTER_UNREAD_MESSAGES = MOCK_CONVERSATIONS.filter((item) => item.messages.some((message) => message.from === "customer" && !message.read)).length;

// Lịch rảnh theo ngày, khớp SitterScheduleResponse của booking-service:
// boarding* = nhận tại nhà bảo mẫu (Lưu trú, Tắm và chăm sóc); visit* = đến tận nơi (Dắt dạo, Ghé thăm).
// offset: số ngày tính từ hôm nay (ngày thật được tính khi hiển thị).
export const MOCK_SITTER_SCHEDULES = [
  { offset: -2, boardingCapacity: 2, boardingBooked: 1, visitCapacity: 3, visitBooked: 2, isAvailable: true },
  { offset: -1, boardingCapacity: 2, boardingBooked: 1, visitCapacity: 3, visitBooked: 1, isAvailable: true },
  { offset: 0, boardingCapacity: 2, boardingBooked: 1, visitCapacity: 3, visitBooked: 2, isAvailable: true },
  { offset: 1, boardingCapacity: 2, boardingBooked: 1, visitCapacity: 3, visitBooked: 1, isAvailable: true },
  { offset: 2, boardingCapacity: 2, boardingBooked: 2, visitCapacity: 2, visitBooked: 2, isAvailable: true },
  { offset: 3, boardingCapacity: 2, boardingBooked: 1, visitCapacity: 0, visitBooked: 0, isAvailable: true },
  { offset: 4, boardingCapacity: 0, boardingBooked: 0, visitCapacity: 0, visitBooked: 0, isAvailable: false },
  { offset: 5, boardingCapacity: 2, boardingBooked: 0, visitCapacity: 3, visitBooked: 1, isAvailable: true },
  { offset: 6, boardingCapacity: 2, boardingBooked: 0, visitCapacity: 3, visitBooked: 0, isAvailable: true },
  { offset: 8, boardingCapacity: 1, boardingBooked: 0, visitCapacity: 2, visitBooked: 0, isAvailable: true },
  { offset: 9, boardingCapacity: 1, boardingBooked: 0, visitCapacity: 2, visitBooked: 0, isAvailable: true },
];
