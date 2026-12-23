// DỮ LIỆU MẪU trang Cài đặt của bảo mẫu.
// TODO (nối backend): chưa có API cài đặt thông báo / tùy chọn nhận đơn / phiên đăng nhập / đổi mật khẩu.
// isAcceptingBookings đã có ở SitterProfile (identity-pet-service), các mục còn lại cần thêm.

const HOUR = 60 * 60 * 1000;
const ago = (hours) => new Date(Date.now() - hours * HOUR).toISOString();

export const MOCK_SITTER_SETTINGS = {
  notifications: {
    newBooking: true,
    message: true,
    reminder: true,
    payment: true,
    review: true,
    email: false,
    web: true,
  },
  booking: {
    isAcceptingBookings: true, // SitterProfile.isAcceptingBookings
    autoAccept: false, // backend chưa hỗ trợ tự nhận đơn
    responseTime: "2h", // thời gian phản hồi mong muốn
    serviceAreas: ["Quận 1", "Quận 3", "Quận 10", "Phú Nhuận", "Bình Thạnh"],
    animals: ["dog", "cat"],
    maxPets: 2, // số bé tối đa ở cùng lúc (mặc định khi mở lịch rảnh)
  },
  account: {
    language: "vi",
    showEarningsOnOverview: true,
    compactCards: false,
  },
};

export const RESPONSE_TIMES = [
  { id: "1h", label: "Trong 1 giờ" },
  { id: "2h", label: "Trong 2 giờ" },
  { id: "6h", label: "Trong 6 giờ" },
  { id: "12h", label: "Trong 12 giờ" },
];

export const DISTRICTS = ["Quận 1", "Quận 3", "Quận 5", "Quận 7", "Quận 10", "Bình Thạnh", "Phú Nhuận", "Gò Vấp", "Tân Bình", "Thủ Đức"];

// Phiên đăng nhập
export const MOCK_SESSIONS = [
  { id: "d1", device: "Chrome trên Windows", place: "TP. Hồ Chí Minh", lastActive: ago(0), current: true },
  { id: "d2", device: "Ứng dụng trên iPhone", place: "TP. Hồ Chí Minh", lastActive: ago(5) },
  { id: "d3", device: "Safari trên MacBook", place: "Đà Lạt", lastActive: ago(24 * 6) },
];
