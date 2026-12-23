// Dữ liệu mẫu nhật ký chăm sóc, chỉ dùng cho giao diện.
export const JOURNAL_SAMPLES = [
  { id: "j1", sessionId: "t2", pet: { name: "Lu", animal: "dog" }, type: "UPDATE", status: "PUBLISHED", title: "Lu ăn sáng ngon miệng", body: "Bé đã ăn hết khẩu phần sáng, uống nước đầy đủ và chơi cùng bóng cao su.", dayOffset: 0, time: "09:15" },
  { id: "j2", sessionId: "t1", pet: { name: "Miu", animal: "cat" }, type: "CHECK_OUT", status: "PUBLISHED", title: "Hoàn thành ghé thăm Miu", body: "Đã thay nước, dọn khay cát và chơi với bé khoảng 15 phút. Miu khá thư giãn.", dayOffset: 0, time: "08:45" },
  { id: "j3", sessionId: "t2", pet: { name: "Lu", animal: "dog" }, type: "CHECK_IN", status: "PUBLISHED", title: "Lu đã đến nơi lưu trú", body: "Bé làm quen không gian mới và đã nghỉ ngơi ở góc nằm của mình.", dayOffset: 1, time: "07:10" },
  { id: "j4", sessionId: "t2", pet: { name: "Lu", animal: "dog" }, type: "UPDATE", status: "DRAFT", title: "Cập nhật buổi chiều", body: "Dự định đưa Lu đi dạo và cập nhật thêm tình hình vận động của bé.", dayOffset: 0, time: "10:00" },
];
