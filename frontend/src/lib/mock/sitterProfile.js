// DỮ LIỆU MẪU trang Hồ sơ cá nhân của bảo mẫu. Thông tin cá nhân là bịa, không thuộc về người thật nào.
// Trường khớp SitterProfile của identity-pet-service: bio, certifications, experienceYears, province, ward (backend còn là district),
// addressDetail, facilityPhotoUrls, kycStatus (DRAFT | PENDING | VERIFIED | REJECTED), isAcceptingBookings, rating.
// Dịch vụ khớp SitterServiceResponse: serviceType (BOARDING | WALKING | GROOMING | DROP_IN), basePrice, durationMinutes, description, isActive.
import { FACILITY_PHOTOS, SITTER_PHOTOS, unsplash } from "./photos";

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days) => new Date(Date.now() - days * DAY).toISOString();

export const MOCK_SITTER_PROFILE = {
  avatar: unsplash(SITTER_PHOTOS.avatar, 320),
  cover: unsplash(SITTER_PHOTOS.cover, 1600, 560),
  // Họ tên + email lấy từ tài khoản đang đăng nhập, phần còn lại là mẫu
  birthday: "1998-04-12",
  gender: "FEMALE",
  phone: "0901 234 567",
  addressDetail: "Hẻm 42 Trần Quang Diệu",
  ward: "Phường Nhiêu Lộc",
  province: "Thành phố Hồ Chí Minh",
  serviceAreas: ["Phường Sài Gòn", "Phường Nhiêu Lộc", "Phường Xuân Hòa", "Phường Hòa Hưng", "Phường Phú Nhuận", "Phường Bình Thạnh"],
  experienceYears: 4,
  rating: 4.9,
  ratingCount: 38,
  completedOrders: 126,
  bio: "Xin chào! Mình là một người yêu động vật và có kinh nghiệm chăm sóc chó mèo. Mình luôn cố gắng tạo ra môi trường an toàn, thoải mái để các bé cảm thấy như đang ở nhà.",
  animals: ["dog", "cat"],
  skills: ["Cho uống thuốc", "Chăm bé lớn tuổi", "Cắt móng, chải lông", "Sơ cứu cơ bản cho thú cưng"],
  availability: "Thứ 2 – Chủ nhật, 7:00 – 21:00. Nhận lưu trú qua đêm tối đa 2 bé.",
  certifications: "Chứng nhận sơ cứu thú cưng cơ bản (2024)",
};

// Xác minh danh tính. Số giấy tờ chỉ giữ 3 số cuối; không có ảnh giấy tờ thật.
export const MOCK_KYC = {
  status: "VERIFIED",
  documentType: "CCCD",
  nameOnDocument: "NGUYEN MINH ANH",
  documentLast3: "123",
  submittedAt: daysAgo(40),
  reviewedAt: daysAgo(38),
  rejectReason: null,
};

export const DOCUMENT_TYPES = { CCCD: "Căn cước công dân", PASSPORT: "Hộ chiếu", DRIVER: "Giấy phép lái xe" };

// Ảnh không gian lưu trú. status: APPROVED | PENDING | REJECTED (duyệt ảnh)
export const MOCK_FACILITY_PHOTOS = [
  { id: "f1", label: "Phòng sinh hoạt", url: FACILITY_PHOTOS.living, status: "APPROVED" },
  { id: "f2", label: "Khu vui chơi", url: FACILITY_PHOTOS.play, status: "APPROVED" },
  { id: "f3", label: "Khu ăn uống", url: FACILITY_PHOTOS.eating, status: "APPROVED" },
  { id: "f4", label: "Khu nghỉ ngơi", url: FACILITY_PHOTOS.resting, status: "PENDING" },
  { id: "f5", label: "Sân ngoài trời", url: FACILITY_PHOTOS.garden, status: "APPROVED" },
  { id: "f6", label: "Góc nhà cho chó", url: FACILITY_PHOTOS.corner, status: "REJECTED", note: "Ảnh hơi tối, chụp lại giúp mình nhé." },
].map((photo) => ({ ...photo, thumb: unsplash(photo.url, 480, 360), full: unsplash(photo.url, 1400, 1000) }));

// Dịch vụ & giá (4 loại dịch vụ backend đang hỗ trợ)
export const MOCK_SITTER_SERVICES = [
  { id: "s1", serviceType: "BOARDING", description: "Bé ở lại nhà bạn qua đêm, có phòng riêng và sân chơi.", basePrice: 320000, unit: "đêm", durationMinutes: 1440, isActive: true },
  { id: "s2", serviceType: "WALKING", description: "Dắt bé đi dạo quanh công viên, báo lại quãng đường sau mỗi lượt.", basePrice: 90000, unit: "lượt 45 phút", durationMinutes: 45, isActive: true },
  { id: "s3", serviceType: "DROP_IN", description: "Ghé nhà khách cho ăn, thay nước, dọn cát và chơi với bé.", basePrice: 80000, unit: "lượt 30 phút", durationMinutes: 30, isActive: true },
  { id: "s4", serviceType: "GROOMING", description: "Tắm, sấy, chải lông và cắt móng tại nhà bạn.", basePrice: 150000, unit: "lượt", durationMinutes: 90, isActive: false },
];
