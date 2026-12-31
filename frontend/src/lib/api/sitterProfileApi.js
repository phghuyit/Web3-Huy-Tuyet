import apiClient from "./apiClient.js";

const NOT_FOUND = 3001;

// Hồ sơ bảo mẫu của tài khoản đang đăng nhập; null nếu chưa từng tạo
export async function getMySitterProfile() {
  try {
    return await apiClient.get("/api/identity/sitter/profile/my");
  } catch (err) {
    if (err.code === NOT_FOUND) return null;
    throw err;
  }
}

export const createSitterProfile = (profile) => apiClient.post("/api/identity/sitter/profile", profile);
// Ghi đè toàn bộ hồ sơ: trường nào không gửi sẽ bị xóa
export const updateSitterProfile = (profile) => apiClient.put("/api/identity/sitter/profile", profile);
// DRAFT hoặc REJECTED -> PENDING, hồ sơ xuất hiện ở trang duyệt của admin
export const submitSitterKyc = () => apiClient.post("/api/identity/sitter/kyc/submit");
