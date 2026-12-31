import apiClient from "./apiClient.js";

// Trả về giao dịch kèm paymentUrl để chuyển khách sang trang VNPay
export function createVnpayPayment(bookingId) {
  return apiClient.post("/api/payment/vnpay/create", { bookingId });
}

// query: nguyên chuỗi tham số VNPay gắn vào đường dẫn khi đưa khách quay về, backend cần đủ để kiểm tra chữ ký
export function getVnpayReturn(query) {
  return apiClient.get(`/api/payment/vnpay/return?${query}`);
}
