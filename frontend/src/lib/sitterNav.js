// Điều hướng của khu bảo mẫu (mục 5.3 báo cáo). slug = tên thư mục trang con trong app/sitter/ ("" là trang Tổng quan).
// color + text dùng cho trang tạm (SectionPlaceholder) của các mục chưa làm.
const PAGES = {
  overview: { slug: "", href: "/sitter", label: "Tổng quan", short: "Tổng quan", icon: "home" },
  schedule: { slug: "schedule", href: "/sitter/schedule", label: "Lịch chăm sóc", short: "Lịch", icon: "calendar", color: "bg-mint", text: "Mở lịch theo ngày, đặt sức chứa lưu trú và số ca theo lượt." },
  requests: { slug: "requests", href: "/sitter/requests", label: "Đơn nhận được", short: "Đơn", icon: "inbox", color: "bg-peach", text: "Xem hạng mục dịch vụ và địa chỉ, bấm Chấp nhận hoặc Từ chối." },
  messages: { slug: "messages", href: "/sitter/messages", label: "Tin nhắn", short: "Tin nhắn", icon: "chat", color: "bg-lilac", text: "Trò chuyện với khách về lịch chăm sóc và tình hình của bé." },
  reviews: { slug: "reviews", href: "/sitter/reviews", label: "Đánh giá", short: "Đánh giá", icon: "star", color: "bg-pink", text: "Đánh giá khách để lại sau mỗi đơn, kèm phản hồi của bạn." },
  earnings: { slug: "earnings", href: "/sitter/earnings", label: "Thu nhập", short: "Thu nhập", icon: "wallet", color: "bg-lilac", text: "Thu nhập ròng và trạng thái nhận lương." },
  profile: { slug: "profile", href: "/sitter/profile", label: "Hồ sơ cá nhân", short: "Hồ sơ", icon: "user", color: "bg-mint", text: "Tiểu sử, xác minh danh tính (KYC), ảnh không gian lưu trú, tài khoản nhận lương." },
  settings: { slug: "settings", href: "/sitter/settings", label: "Cài đặt", short: "Cài đặt", icon: "settings", color: "bg-lilac", text: "Thông báo, quyền riêng tư và tùy chọn nhận đơn." },
  journal: { slug: "journal", href: "/sitter/journal", label: "Nhật ký chăm sóc", short: "Nhật ký", icon: "camera", color: "bg-pink", text: "Check-in, đăng ảnh nhật ký và check-out hoàn tất." },
  pricing: { slug: "pricing", href: "/sitter/pricing", label: "Bảng giá của tôi", short: "Bảng giá", icon: "tag", color: "bg-lilac", text: "Đặt giá riêng cho từng cặp Dịch vụ + Loài thú cưng." },
};

export const SITTER_ROUTES = PAGES;

// Sidebar (màn rộng) và ngăn kéo menu (màn hẹp)
export const SITTER_SIDEBAR = ["overview", "schedule", "journal", "requests", "messages", "reviews", "earnings", "pricing", "profile", "settings"].map((key) => PAGES[key]);
// Menu ngang trên header
export const SITTER_HEADER = [PAGES.overview, PAGES.schedule, { ...PAGES.profile, label: "Hồ sơ" }];
// Thanh tab dưới đáy màn hình điện thoại
export const SITTER_TABS = [PAGES.overview, PAGES.schedule, PAGES.requests, PAGES.messages, PAGES.profile];
// Menu tài khoản
export const SITTER_ACCOUNT = [PAGES.profile, PAGES.pricing, PAGES.settings];

// Trang con theo slug (trừ Tổng quan)
export const getSitterSection = (slug) => Object.values(PAGES).find((item) => item.slug && item.slug === slug);

// Mục đang mở: /sitter chỉ khớp đúng chính nó, các mục khác khớp cả trang con bên trong
export const isActiveSitterHref = (pathname, href) =>
  href === "/sitter" ? pathname === "/sitter" : pathname === href || pathname.startsWith(`${href}/`);
