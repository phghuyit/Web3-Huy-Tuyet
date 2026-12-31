import axios from "axios";

// shortcut: lưu JWT ở localStorage, chuyển sang HttpOnly Cookie khi backend hỗ trợ
const TOKEN_KEY = "pawmew_access_token";
const isBrowser = () => typeof window !== "undefined";

export function getAccessToken() {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token) {
  if (!isBrowser() || !token) return;
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // trình duyệt chặn storage
  }
}

export function clearAccessToken() {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // trình duyệt chặn storage
  }
}

const unauthorizedListeners = new Set();
export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

const ERROR_MESSAGES = {
  // Common (dùng chung cả 4 service)
  1001: "Mã lỗi không hợp lệ.",
  1002: "Dữ liệu nhập vào chưa hợp lệ.",
  1003: "Email hoặc mật khẩu không đúng.",
  1004: "Bạn không có quyền thực hiện thao tác này.",
  9999: "Hệ thống đang gặp sự cố, vui lòng thử lại sau.",

  // Identity-Pet Service (1005–4005)
  1005: "Email hoặc số điện thoại đã được sử dụng.",
  1006: "Không tìm thấy tài khoản.",
  1007: "Tài khoản đang bị khóa hoặc chưa kích hoạt.",
  1008: "Mật khẩu vượt quá 72 ký tự.",
  1009: "Không thể khởi tạo bộ xác thực phiên đăng nhập.",
  1010: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.",
  1011: "Không thể tạo mã xác thực đăng nhập.",
  1012: "Không tìm thấy vai trò.",
  1013: "Vai trò đã tồn tại.",
  1014: "Không tìm thấy quyền hạn.",
  1015: "Quyền hạn đã tồn tại.",

  2001: "Không tìm thấy loài thú cưng.",
  2002: "Loài thú cưng đã tồn tại.",
  2003: "Không tìm thấy thú cưng.",
  2004: "Loài thú cưng hiện không hoạt động.",

  3001: "Không tìm thấy hồ sơ bảo mẫu.",
  3002: "Hồ sơ bảo mẫu đã tồn tại.",
  3003: "Không tìm thấy dịch vụ của bảo mẫu.",
  3004: "Dịch vụ cho loài thú cưng này đã tồn tại.",
  3005: "Trạng thái xác minh KYC không hợp lệ.",

  4001: "Không tìm thấy danh mục tin tức.",
  4002: "Danh mục tin tức đã tồn tại.",
  4003: "Không tìm thấy bài viết.",
  4004: "Đường dẫn bài viết đã tồn tại.",
  4005: "Không tìm thấy nội dung bài viết.",

  // Booking Service (5001–5302)
  5001: "Không tìm thấy đơn đặt lịch.",
  5002: "Trạng thái đơn đặt lịch không hợp lệ.",
  5003: "Không tìm thấy dịch vụ khả dụng.",
  5004: "Bạn không thể tự đặt dịch vụ của chính mình.",
  5005: "Khoảng thời gian đặt lịch không hợp lệ.",
  5006: "Đã quá thời hạn xử lý đơn đặt lịch.",
  5007: "Không thể hủy đơn đặt lịch ở trạng thái hiện tại.",
  5008: "Bảo mẫu không có quyền thao tác với đơn này.",
  5009: "Chưa tạo được phiếu hoàn tiền nên đơn chưa bị hủy. Vui lòng thử lại sau ít phút.",

  5101: "Không tìm thấy lịch làm việc.",
  5102: "Lịch làm việc cho ngày này đã tồn tại.",
  5103: "Sức chứa dịch vụ không hợp lệ.",
  5104: "Bảo mẫu nghỉ vào một ngày trong khoảng đặt.",
  5105: "Đã hết chỗ lưu trú cho ngày này.",
  5106: "Đã hết lượt chăm sóc trong ngày.",
  5107: "Không thể xóa lịch đã có đơn đặt.",
  5108: "Có ngày trong khoảng đặt chưa được mở lịch nhận đơn.",
  5109: "Ngày bắt đầu không được sau ngày kết thúc.",

  5201: "Không tìm thấy đánh giá.",
  5202: "Đơn hàng này đã được đánh giá.",
  5203: "Chỉ có thể đánh giá đơn hàng đã hoàn thành.",
  5204: "Bạn không thể tự đánh giá chính mình.",

  5301: "Không tìm thấy nhật ký chăm sóc.",
  5302: "Chỉ có thể thêm nhật ký khi đơn đang được chăm sóc.",

  // Payment Service (6001–6204)
  6001: "Không tìm thấy giao dịch thanh toán.",
  6002: "Đơn hàng này đã được thanh toán.",
  6003: "Liên kết thanh toán đã hết hạn.",
  6004: "Chữ ký VNPay không hợp lệ.",
  6005: "Số tiền thanh toán không khớp với tổng đơn hàng.",
  6006: "Trạng thái giao dịch thanh toán không hợp lệ.",
  6007: "Phát hiện giao dịch thanh toán trùng lặp.",
  6008: "Nhận được thanh toán sau khi đơn đã hủy hoặc hết hạn.",
  6009: "Đơn không ở trạng thái chờ thanh toán hoặc đã quá hạn thanh toán.",
  6010: "Không tìm thấy đơn cần thanh toán.",
  6011: "Chưa kết nối được dịch vụ đặt lịch. Vui lòng thử lại sau.",
  6012: "Cổng thanh toán VNPay chưa sẵn sàng.",

  6101: "Khoản chi trả vẫn đang trong thời gian chờ xử lý.",
  6102: "Khoản thu nhập đã được chuyển cho bảo mẫu.",
  6103: "Khoản chi trả đang bị tạm giữ do khiếu nại.",
  6104: "Đã hết thời hạn gửi khiếu nại.",
  6105: "Thiếu thông tin xác nhận chuyển khoản cho bảo mẫu.",

  6201: "Không tìm thấy yêu cầu hoàn tiền.",
  6202: "Yêu cầu hoàn tiền cho giao dịch này đã tồn tại.",
  6203: "Trạng thái yêu cầu hoàn tiền không hợp lệ.",
  6204: "Thiếu thông tin tài khoản ngân hàng hoàn tiền.",

  // Notification Service (7001–7004)
  7001: "Không tìm thấy thông báo.",
  7002: "Không tìm thấy thông báo trong hộp thư.",
  7003: "Sự kiện thông báo đã được xử lý trước đó.",
  7004: "Thông báo đã được đánh dấu đã đọc.",
};

export function extractError(err) {
  const status = err?.response?.status ?? null;
  const data = err?.response?.data ?? err?.data;
  const code = typeof data?.code === "number" ? data.code : null;
  const message =
    (code && ERROR_MESSAGES[code]) ||
    data?.message ||
    (status === 401
      ? ERROR_MESSAGES[1003]
      : err?.request
        ? "Không thể kết nối máy chủ. Vui lòng kiểm tra lại mạng hoặc backend."
        : err?.message || "Đã có lỗi xảy ra, vui lòng thử lại.");
  const error = new Error(message);
  error.code = code;
  error.status = status;
  return error;
}

const notifyUnauthorized = () => {
  if (!getAccessToken()) return;
  clearAccessToken();
  unauthorizedListeners.forEach((fn) => fn());
};

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body.code === "number") {
      if (body.code === 1000) return body.result;
      if (body.code === 1010) notifyUnauthorized();
      return Promise.reject(extractError({ response: { status: response.status, data: body } }));
    }
    return body;
  },
  (error) => {
    const status = error?.response?.status;
    const code = error?.response?.data?.code;
    const isLogin = error?.config?.url?.includes("/auth/login");
    if ((status === 401 || code === 1010) && !isLogin) notifyUnauthorized();
    return Promise.reject(extractError(error));
  },
);

export default apiClient;
