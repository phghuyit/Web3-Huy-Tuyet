// DỮ LIỆU KHU QUẢN TRỊ: để trống, chờ ráp API. Tên trường là camelCase của cột trong DB.
// Mọi trang /admin/* chỉ đọc qua useAdmin() (src/lib/admin.jsx), nên khi có API chỉ cần thay chỗ này và các hàm trong đó.

// TODO(identity-pet-service): GET danh sách users
// { id, email, fullName, phone, avatarUrl, roles: ["CUSTOMER" | "PET_SITTER" | "ADMIN"], status: "ACTIVE" | "INACTIVE" | "BANNED", createdAt }
export const ADMIN_USERS = [];

// TODO(identity-pet-service): GET sitter_profiles kèm email, họ tên của users
// { userId, fullName, email, phone, bio, experienceYears, certifications, province, ward, addressDetail,
//   facilityPhotoUrls: [url], kycDocumentUrls: [url], bankName, bankAccountNo, bankAccountHolder,
//   kycStatus: "DRAFT" | "PENDING" | "VERIFIED" | "REJECTED", kycSubmittedAt, kycReviewedAt, kycReviewedBy, kycRejectReason }
export const ADMIN_SITTER_PROFILES = [];

// TODO(booking-service): GET danh sách bookings kèm booking_details và job_care_logs
// { id, bookingCode, customerId, customerName, customerPhone, sitterId, sitterName, sitterPhone,
//   serviceStartAt, serviceEndAt, petCount, totalAmount, customerNote, status, createdAt, sitterResponseDeadline,
//   acceptedAt, paymentExpiresAt, confirmedAt, freeCancelUntil, sitterStartAt, sitterCompletedAt,
//   rejectedAt, expiredAt, cancelledAt, cancelledBy, cancelReason, isLateCancellation,
//   details: [{ id, serviceType: "BOARDING" | "WALKING" | "GROOMING" | "DROP_IN", startDate, endDate, units, subtotalAmount }],
//   careLogs: [{ id, activityType, description, mediaUrls: [url], loggedAt }],
//   statusChanges: [{ from, to, reason, at, by }] }
// Lưu ý: statusChanges (Admin sửa trạng thái đơn) chưa có bảng/cột trong booking-service, nhóm cần thống nhất nơi lưu.
export const ADMIN_BOOKINGS = [];

// TODO(payment-service): GET payment_transactions
// { id, bookingId, bookingCode, payerId, sitterId, amount, paymentMethod, vnpTxnRef, vnpTransactionNo, vnpResponseCode, vnpBankCode, rawIpn,
//   status: "PENDING" | "SUCCESS" | "FAILED" | "DUPLICATE" | "ORPHANED", linkExpiresAt, paidAt, settlementType,
//   refundAmount, platformFee, sitterEarning, sitterPenaltyAmount, settledAt, payoutAvailableAt,
//   payoutStatus: "NONE" | "HOLDING" | "DISPUTED" | "READY_FOR_PAYOUT" | "PAID" | "CANCELLED",
//   payoutPaidAt, payoutTransferRef, payoutPaidByAdminId, createdAt,
//   disputeReason, disputedAt, disputeNote }
// Lưu ý: 3 trường dispute* chưa có cột trong payment_transactions, nhóm cần thống nhất nơi lưu.
export const ADMIN_PAYMENTS = [];

// TODO(payment-service): GET refunds
// { id, bookingId, bookingCode, paymentTransactionId, payerId, payerName, amount,
//   reason: "CANCELLATION" | "DUPLICATE_PAYMENT" | "ORPHANED_PAYMENT" | "DISPUTE_REFUND", method: "BANK_TRANSFER" | "VNPAY_REFUND",
//   status: "PENDING" | "COMPLETED" | "FAILED", refundBankInfo, transferRef, failureReason, processedByAdminId, requestedAt, completedAt }
export const ADMIN_REFUNDS = [];

// TODO(identity-pet-service): GET news kèm news_contents
// { id, newsCategoryId, animalCategoryId, title, slug, summary, thumbnailUrl, contentHtml,
//   status: "DRAFT" | "PUBLISHED" | "ARCHIVED", viewCount, isFeatured, publishedAt, createdAt, updatedAt }
export const ADMIN_NEWS = [];

// TODO(identity-pet-service): GET news_categories và animal_categories
// { id, name, slug, description, displayOrder, isActive } (animal_categories có thêm iconUrl)
export const ADMIN_NEWS_CATEGORIES = [];
export const ADMIN_ANIMAL_CATEGORIES = [];

// TODO(identity-pet-service): GET /role và GET /permission
// role: { name, description, permissions: [tên quyền] }, permission: { name, description }
export const ADMIN_ROLES = [];
export const ADMIN_PERMISSIONS = [];

// TODO(notification-service): GET hộp thư của admin đang đăng nhập
// { id, type, title, content, referenceType: "BOOKING" | "PAYMENT" | "REFUND" | "SITTER_PROFILE" | "NEWS" | "SYSTEM", referenceId, isRead, createdAt }
export const ADMIN_NOTIFICATIONS = [];
