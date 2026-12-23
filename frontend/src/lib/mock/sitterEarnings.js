// DỮ LIỆU MẪU trang Thu nhập. Số tiền, mã giao dịch đều là bịa.
// TODO (nối backend): payment-service chưa có API. Cần: tổng hợp thu nhập, thu nhập theo ngày, các khoản thanh toán theo đơn,
// lịch sử giao dịch (tìm kiếm, lọc, phân trang), tài khoản nhận tiền (bankName / bankAccountNo / bankAccountHolder ở SitterProfile).

const DAY = 24 * 60 * 60 * 1000;
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
const daysAgo = (days, hour = 10) => {
  const d = startOfToday();
  d.setDate(d.getDate() - days);
  d.setHours(hour);
  return d.toISOString();
};

// Phí nền tảng mẫu: 15% giá trị đơn. TODO (nối backend): lấy tỉ lệ phí thật từ payment-service
export const PLATFORM_FEE_RATE = 0.15;

// Số giả ngẫu nhiên nhưng cố định (cùng kết quả mỗi lần tải) để biểu đồ không nhảy lung tung
const seeded = (seed) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

// Thu nhập thực nhận theo ngày trong 365 ngày qua: [{ date: "YYYY-MM-DD", amount }]
// Tổng các ngày của tháng này đúng bằng MONTH_EARNINGS để khớp thẻ "Thu nhập tháng này" ở trang Tổng quan.
const MONTH_EARNINGS = 4860000;
function buildDaily() {
  const today = startOfToday();
  const days = [];
  for (let i = 364; i >= 0; i -= 1) {
    const date = new Date(today.getTime() - i * DAY);
    const busy = date.getDay() === 0 || date.getDay() === 6 ? 1.5 : 1;
    const raw = seeded(i) < 0.3 ? 0 : Math.round((80 + seeded(i + 500) * 420) * busy) * 1000;
    days.push({ date, amount: raw });
  }
  // Co giãn các ngày của tháng này cho tổng = MONTH_EARNINGS
  const month = days.filter(({ date }) => date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear());
  const sum = month.reduce((total, item) => total + item.amount, 0) || 1;
  month.forEach((item) => (item.amount = Math.round((item.amount / sum) * MONTH_EARNINGS / 1000) * 1000));
  const diff = MONTH_EARNINGS - month.reduce((total, item) => total + item.amount, 0);
  month[month.length - 1].amount += diff;
  const pad = (n) => String(n).padStart(2, "0");
  return days.map(({ date, amount }) => ({ date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`, amount }));
}
export const MOCK_DAILY_EARNINGS = buildDaily();

// Các khoản thanh toán theo đơn. status: PENDING (chờ thanh toán) | PROCESSING (đang xử lý) | PAID | REFUNDED
const payout = (item) => {
  const fee = Math.round(item.total * PLATFORM_FEE_RATE);
  return { ...item, fee, net: item.status === "REFUNDED" ? 0 : item.total - fee };
};
export const MOCK_PAYOUTS = [
  payout({ orderId: "BK-8B22A4", petName: "Mướp", service: "GROOMING", completedAt: daysAgo(4, 16), total: 150000, status: "PENDING" }),
  payout({ orderId: "BK-6A11C0", petName: "Mochi", service: "BOARDING", completedAt: daysAgo(8, 10), total: 640000, status: "PROCESSING" }),
  payout({ orderId: "BK-3F90B2", petName: "Lu", service: "BOARDING", completedAt: daysAgo(15, 18), total: 960000, status: "PAID" }),
  payout({ orderId: "BK-2C71E4", petName: "Bông", service: "WALKING", completedAt: daysAgo(21, 18), total: 90000, status: "PAID" }),
  payout({ orderId: "BK-1B08F3", petName: "Kem", service: "DROP_IN", completedAt: daysAgo(26, 9), total: 80000, status: "REFUNDED" }),
];

export const MOCK_EARNINGS_SUMMARY = {
  total: MOCK_DAILY_EARNINGS.reduce((sum, item) => sum + item.amount, 0),
  month: MONTH_EARNINGS,
  monthChange: 12, // % so với tháng trước
  // Đơn đã xong nhưng tiền chưa về tài khoản (chờ thanh toán + đang xử lý)
  pending: MOCK_PAYOUTS.filter((item) => item.status === "PENDING" || item.status === "PROCESSING").reduce((sum, item) => sum + item.net, 0),
};
MOCK_EARNINGS_SUMMARY.received = MOCK_EARNINGS_SUMMARY.total - MOCK_EARNINGS_SUMMARY.pending;

// Lịch sử giao dịch. amount âm = tiền ra (phí, hoàn tiền). status: SUCCESS | PENDING | FAILED
const TX_TEMPLATES = [
  ["Thu nhập đơn lưu trú qua đêm", 544000],
  ["Thu nhập đơn dắt dạo", 76500],
  ["Thu nhập đơn ghé thăm tại nhà", 68000],
  ["Thu nhập đơn tắm và chăm sóc", 127500],
  ["Rút tiền về tài khoản ngân hàng", -1500000],
  ["Thu nhập đơn lưu trú qua đêm", 816000],
  ["Hoàn tiền cho khách (đơn bị hủy)", -68000],
];
export const MOCK_TRANSACTIONS = Array.from({ length: 26 }, (_, i) => {
  const [description, amount] = TX_TEMPLATES[i % TX_TEMPLATES.length];
  const status = i === 0 ? "PENDING" : i === 9 ? "FAILED" : "SUCCESS";
  return {
    id: `TX-${String(240318 - i * 7).padStart(6, "0")}`,
    at: daysAgo(i * 3 + (i % 2), 9 + (i % 9)),
    description,
    amount,
    status,
  };
});

// Tài khoản nhận tiền: chỉ giữ 4 số cuối, không đưa số đầy đủ lên giao diện
export const MOCK_BANK_ACCOUNT = { bankName: "Vietcombank", holder: "NGUYEN MINH ANH", last4: "6789", verified: true };
