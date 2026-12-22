// Định dạng ngày giờ dùng chung cho khu bảo mẫu (giờ địa phương của trình duyệt)
const pad = (n) => String(n).padStart(2, "0");
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const fmtClock = (iso) => {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// 24/12/2026
export const fmtDate = (iso) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

// "Hôm nay" / "Hôm qua" / "Thứ Ba, 20/12/2026"
const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
export const fmtDayLabel = (iso, now = Date.now()) => {
  const d = new Date(iso);
  const today = new Date(now);
  const yesterday = new Date(now - 24 * 60 * 60 * 1000);
  if (sameDay(d, today)) return "Hôm nay";
  if (sameDay(d, yesterday)) return "Hôm qua";
  return `${WEEKDAYS[d.getDay()]}, ${fmtDate(iso)}`;
};

// Mốc thời gian ngắn cho danh sách: "14:05" (hôm nay) / "Hôm qua" / "20/12"
export const fmtShort = (iso, now = Date.now()) => {
  const d = new Date(iso);
  if (sameDay(d, new Date(now))) return fmtClock(iso);
  if (sameDay(d, new Date(now - 24 * 60 * 60 * 1000))) return "Hôm qua";
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
};

// "3 ngày trước" kiểu tương đối
export const fmtAgo = (iso, now = Date.now()) => {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return fmtDate(iso);
};
