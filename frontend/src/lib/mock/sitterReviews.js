// DỮ LIỆU MẪU trang Đánh giá. Trường khớp ReviewResponse của booking-service
// (id, bookingId, reviewerNameSnapshot, rating, comment, sitterReply, sitterRepliedAt, createdAt),
// thêm vài trường hiển thị (ảnh khách, tên bé, dịch vụ, ảnh gửi kèm) mà API hiện chưa trả về.
import { customerPhoto, REVIEW_PHOTOS, unsplash } from "./photos";

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days, hours = 0) => new Date(Date.now() - days * DAY - hours * 60 * 60 * 1000).toISOString();

const review = (item) => ({ ...item, reviewerPhoto: customerPhoto(item.reviewerNameSnapshot) });

// Tổng hợp toàn bộ đánh giá (SitterProfile có ratingSum / ratingCount; phân bố sao chưa có API)
export const MOCK_REVIEW_SUMMARY = { average: 4.9, total: 38, distribution: { 5: 34, 4: 3, 3: 1, 2: 0, 1: 0 } };

// Các đánh giá gần nhất (trang đầu)
export const MOCK_REVIEWS = [
  review({
    id: "r1",
    bookingId: "BK-8B22A4",
    reviewerNameSnapshot: "Minh Khoa",
    rating: 5,
    petName: "Mướp",
    service: "GROOMING",
    comment: "Mướp được tắm sạch, sấy khô kỹ, móng cắt gọn. Bạn còn gửi ảnh trước và sau khi tắm nên mình rất yên tâm.",
    photos: [unsplash(REVIEW_PHOTOS.kittenToy, 480, 360)],
    createdAt: daysAgo(3),
    sitterReply: null,
    sitterRepliedAt: null,
  }),
  review({
    id: "r2",
    bookingId: "BK-6A11C0",
    reviewerNameSnapshot: "Thu Trang",
    rating: 5,
    petName: "Mochi",
    service: "BOARDING",
    comment: "Bạn chăm sóc Mochi rất chu đáo. Mình nhận được hình ảnh cập nhật thường xuyên và rất yên tâm khi đi công tác.",
    photos: [],
    createdAt: daysAgo(9),
    sitterReply: "Cảm ơn chị Trang! Mochi ngoan lắm, hẹn gặp lại bé lần sau nha.",
    sitterRepliedAt: daysAgo(8, 20),
  }),
  review({
    id: "r3",
    bookingId: "BK-3F90B2",
    reviewerNameSnapshot: "Quốc Bảo",
    rating: 5,
    petName: "Lu",
    service: "BOARDING",
    comment: "Lu về nhà vẫn vui vẻ, ăn ngủ bình thường. Không gian nhà bạn sạch sẽ, có sân cho bé chạy.",
    photos: [unsplash(REVIEW_PHOTOS.puppyBed, 480, 360)],
    createdAt: daysAgo(16),
    sitterReply: "Dạ cảm ơn anh Bảo nhiều ạ!",
    sitterRepliedAt: daysAgo(15),
  }),
  review({
    id: "r4",
    bookingId: "BK-2C71E4",
    reviewerNameSnapshot: "Thanh Hà",
    rating: 4,
    petName: "Bông",
    service: "WALKING",
    comment: "Dắt Bông đi đúng giờ, có báo lại quãng đường. Hôm đó trễ khoảng 10 phút nhưng có nhắn trước.",
    photos: [],
    createdAt: daysAgo(22),
    sitterReply: null,
    sitterRepliedAt: null,
  }),
  review({
    id: "r5",
    bookingId: "BK-7D45A9",
    reviewerNameSnapshot: "Ngọc Hân",
    rating: 5,
    petName: "Miu",
    service: "DROP_IN",
    comment: "Ghé thăm Miu 2 lần mỗi ngày, thay cát và nước đầy đủ. Rất đáng tin cậy.",
    photos: [],
    createdAt: daysAgo(35),
    sitterReply: "Cảm ơn chị Hân đã tin tưởng ạ.",
    sitterRepliedAt: daysAgo(34),
  }),
  review({
    id: "r6",
    bookingId: "BK-1B08F3",
    reviewerNameSnapshot: "Phương Linh",
    rating: 3,
    petName: "Kem",
    service: "DROP_IN",
    comment: "Kem được cho ăn đầy đủ nhưng mình mong được nhắn tin cập nhật nhiều hơn một chút.",
    photos: [],
    createdAt: daysAgo(48),
    sitterReply: null,
    sitterRepliedAt: null,
  }),
  review({
    id: "r7",
    bookingId: "BK-9E62D1",
    reviewerNameSnapshot: "Hoàng Nam",
    rating: 5,
    petName: "Bơ",
    service: "WALKING",
    comment: "Bơ rất thích bạn, lần nào đi dạo về cũng vẫy đuôi tít mù. Sẽ đặt lại!",
    photos: [],
    createdAt: daysAgo(61),
    sitterReply: "Hihi Bơ dễ thương lắm anh ơi 🐶",
    sitterRepliedAt: daysAgo(60),
  }),
];
