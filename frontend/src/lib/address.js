// Địa chỉ 2 cấp từ 01/07/2025: tỉnh/thành phố -> phường/xã/đặc khu, không còn quận/huyện.
// province và ward lưu đúng tên đầy đủ mà API trả về, ví dụ "Thành phố Hồ Chí Minh", "Phường Xuân Hòa".
// TODO (nối backend): sitter_profiles và booking_details đang dùng cột district, cần thống nhất đổi sang phường/xã.

// Ghép địa chỉ để hiển thị, bỏ phần còn trống
export const placeText = (...parts) =>
  parts
    .map((part) => (part ?? "").trim().replace(/^Thành phố /, "TP. "))
    .filter(Boolean)
    .join(", ");
