// DỮ LIỆU MẪU cho khu quản trị, chỉ để xem giao diện: tên, số điện thoại, số tài khoản đều là giả.
// Dạng dữ liệu của từng danh sách được ghi trong ./admin.js.
// Khi ráp API: xóa file này và chỗ gọi createAdminSample() trong src/lib/admin.jsx.
const HOUR = 3600e3;
const DAY = 24 * HOUR;

// Ảnh thay cho giấy tờ thật
const paper = (text) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#eef0f4"/><rect x="20" y="20" width="280" height="160" rx="10" fill="#fff" stroke="#c9ced8"/><rect x="38" y="62" width="66" height="84" rx="6" fill="#dfe3ea"/><g fill="#dfe3ea"><rect x="120" y="70" width="150" height="10" rx="5"/><rect x="120" y="94" width="120" height="10" rx="5"/><rect x="120" y="118" width="136" height="10" rx="5"/></g><text x="160" y="46" font-family="sans-serif" font-size="14" font-weight="700" fill="#4a5060" text-anchor="middle">${text}</text><text x="160" y="168" font-family="sans-serif" font-size="11" fill="#7a8090" text-anchor="middle">Ảnh mẫu</text></svg>`)}`;
const ID_FRONT = paper("CCCD mặt trước");
const ID_BACK = paper("CCCD mặt sau");
const CERT = paper("Chứng chỉ chăm sóc thú cưng");

// Mọi mốc thời gian tính lùi từ `now` để đếm ngược, biểu đồ 7 ngày luôn có số liệu
export function createAdminSample(now) {
  const ago = (hours) => new Date(now - hours * HOUR).toISOString();
  const shift = (iso, ms) => new Date(new Date(iso).getTime() + ms).toISOString();
  // Ngày cách hôm nay `offset` ngày, lúc `hour` giờ
  const at = (offset, hour = 9, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  const user = (id, fullName, phone, roles, joined, more) => ({ id, fullName, email: `${id}@example.com`, phone, avatarUrl: null, roles, status: "ACTIVE", createdAt: at(-joined, 10), ...more });
  const BOTH = ["CUSTOMER", "PET_SITTER"];
  const ONLY = ["CUSTOMER"];
  const users = [
    user("quan-tri", "Nguyễn Hoài Nam", "0900 000 001", ["ADMIN"], 320),
    user("ho-tro", "Võ Khánh Linh", "0900 000 002", ["ADMIN"], 210),
    user("lan-anh", "Trần Lan Anh", "0900 000 011", BOTH, 240, { avatarUrl: "/avatars/lan-anh.jpg" }),
    user("thu-ha", "Phạm Thu Hà", "0900 000 012", BOTH, 225, { avatarUrl: "/avatars/thu-ha.jpg" }),
    user("minh-tuan", "Lê Minh Tuấn", "0900 000 013", BOTH, 198, { avatarUrl: "/avatars/minh-tuan.jpg" }),
    user("ngoc-mai", "Đỗ Ngọc Mai", "0900 000 014", BOTH, 176, { avatarUrl: "/avatars/ngoc-mai.jpg" }),
    user("duc-minh", "Hoàng Đức Minh", "0900 000 015", BOTH, 150, { avatarUrl: "/avatars/duc-minh.jpg" }),
    user("bich-van", "Ngô Bích Vân", "0900 000 016", BOTH, 131, { avatarUrl: "/avatars/bich-van.jpg" }),
    user("anh-thu", "Phan Anh Thư", "0900 000 021", ONLY, 160),
    user("hai-dang", "Lý Hải Đăng", "0900 000 022", ONLY, 142),
    user("quynh-nhu", "Mai Quỳnh Như", "0900 000 023", ONLY, 118),
    user("gia-bao", "Trương Gia Bảo", "0900 000 024", ONLY, 95),
    user("thao-vy", "Đinh Thảo Vy", "0900 000 025", ONLY, 71),
    user("tuan-kiet", "Bùi Tuấn Kiệt", "0900 000 026", ONLY, 44),
    user("my-duyen", "Hồ Mỹ Duyên", "0900 000 027", ONLY, 39, { status: "INACTIVE" }),
    user("van-long", "Tạ Văn Long", "0900 000 028", ONLY, 83, { status: "BANNED" }),
    user("thi-mai", "Đặng Thị Mai", "0900 000 031", ONLY, 26),
    user("gia-huy", "Hoàng Gia Huy", "0900 000 032", ONLY, 19),
    user("thanh-tung", "Bùi Thanh Tùng", "0900 000 033", ONLY, 12),
    user("hong-nhung", "Vũ Hồng Nhung", "0900 000 034", ONLY, 33),
    user("quoc-viet", "Cao Quốc Việt", "0900 000 035", ONLY, 6),
  ];
  const userOf = (id) => users.find((u) => u.id === id);

  const HCM = "Thành phố Hồ Chí Minh";
  const sitter = (userId, kycStatus, years, [province, ward, addressDetail], [bankName, bankAccountNo], more) => {
    const { fullName, email, phone } = userOf(userId);
    return {
      userId, fullName, email, phone, kycStatus, experienceYears: years, province, ward, addressDetail,
      bankName, bankAccountNo, bankAccountHolder: bankName && fullName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toUpperCase(),
      certifications: "Sơ cứu thú cưng cơ bản", bio: "", kycDocumentUrls: [ID_FRONT, ID_BACK], facilityPhotoUrls: [],
      kycSubmittedAt: null, kycReviewedAt: null, kycReviewedBy: null, kycRejectReason: null, ...more,
    };
  };
  const verified = (days, facilityPhotoUrls) => ({ facilityPhotoUrls, kycSubmittedAt: at(-days, 14), kycReviewedAt: at(-days + 1, 10), kycReviewedBy: days % 2 ? "ho-tro" : "quan-tri" });
  const sitters = [
    sitter("thi-mai", "PENDING", 3, [HCM, "Phường Thạnh Mỹ Tây", "24/7 đường Mẫu"], ["Vietcombank", "0000 1111 01"], {
      kycSubmittedAt: ago(76), kycDocumentUrls: [ID_FRONT, ID_BACK, CERT], facilityPhotoUrls: ["/sitters/living2.jpg", "/sitters/bedroom.jpg", "/sitters/balcony.jpg"],
      bio: "Mình nuôi mèo từ nhỏ và đã trông giúp mèo cho hàng xóm khoảng 3 năm. Nhà có phòng riêng cho mèo, cửa sổ đều có lưới.",
    }),
    sitter("gia-huy", "PENDING", 5, ["Thành phố Hà Nội", "Phường Cầu Giấy", "Số 12 ngõ Mẫu"], ["Techcombank", "0000 1111 02"], {
      kycSubmittedAt: ago(45), certifications: "Huấn luyện chó cơ bản, Sơ cứu thú cưng cơ bản", kycDocumentUrls: [ID_FRONT, ID_BACK, CERT], facilityPhotoUrls: ["/sitters/house3.jpg", "/sitters/terrace.jpg"],
      bio: "Từng làm ở trung tâm huấn luyện chó. Nhận chăm chó lớn, có sân rộng để bé chạy.",
    }),
    sitter("thanh-tung", "PENDING", 1, [HCM, "Phường Gò Vấp", null], ["MB Bank", "0000 1111 03"], { kycSubmittedAt: ago(9), certifications: "", facilityPhotoUrls: ["/sitters/bedroom2.jpg"], bio: "Sinh viên thú y năm 3, rảnh buổi chiều và cuối tuần." }),
    sitter("lan-anh", "VERIFIED", 4, [HCM, "Phường Xuân Hòa", "15 đường Mẫu"], ["Vietcombank", "0000 2222 01"], verified(238, ["/sitters/house2.jpg", "/sitters/living1.jpg", "/sitters/terrace.jpg"])),
    sitter("thu-ha", "VERIFIED", 3, [HCM, "Phường Tân Mỹ", "Căn hộ Mẫu, tầng 8"], ["Techcombank", "0000 2222 02"], verified(221, ["/sitters/living2.jpg", "/sitters/bedroom.jpg"])),
    sitter("minh-tuan", "VERIFIED", 6, [HCM, "Phường Thủ Đức", "88 đường Mẫu"], ["ACB", "0000 2222 03"], verified(194, ["/sitters/house1.jpg", "/sitters/living3.jpg"])),
    sitter("ngoc-mai", "VERIFIED", 2, ["Thành phố Hà Nội", "Phường Cầu Giấy", "Số 5 phố Mẫu"], ["BIDV", "0000 2222 04"], verified(173, ["/sitters/living2.jpg", "/sitters/bedroom2.jpg"])),
    sitter("duc-minh", "VERIFIED", 5, ["Thành phố Hà Nội", "Phường Đống Đa", "Số 40 phố Mẫu"], ["VPBank", "0000 2222 05"], verified(148, ["/sitters/living3.jpg", "/sitters/house3.jpg"])),
    // Đổi ngân hàng, chưa nhập lại: minh họa trường hợp chưa chi trả được
    sitter("bich-van", "VERIFIED", 3, ["Thành phố Đà Nẵng", "Phường Hải Châu", "Số 9 đường Mẫu"], [null, null], verified(129, ["/sitters/balcony.jpg", "/sitters/terrace.jpg"])),
    sitter("hong-nhung", "REJECTED", 2, [HCM, "Phường Tân Bình", "31 đường Mẫu"], ["Sacombank", "0000 1111 04"], { kycSubmittedAt: at(-8, 15), kycReviewedAt: at(-7, 9), kycReviewedBy: "ho-tro", kycRejectReason: "Ảnh mặt sau giấy tờ bị mờ, không đọc được. Bạn chụp lại rồi gửi duyệt nhé." }),
    sitter("quoc-viet", "DRAFT", 0, [null, null, null], [null, null], { kycDocumentUrls: [], certifications: "" }),
  ];

  const bookings = [];
  const payments = [];
  const refunds = [];
  const PAID_FROM = ["CONFIRMED", "IN_PROGRESS", "COMPLETED"];

  // services: [[loại, thành tiền]]. pay: trạng thái chi trả + các trường khác của giao dịch, chỉ dùng cho đơn đã trả tiền
  function book(no, customerId, sitterId, status, { created, start, end, services, note = "", logs = [], pay, ...more }) {
    const customer = userOf(customerId);
    const caregiver = userOf(sitterId);
    const id = `booking-${no}`;
    const day = new Date(created);
    const bookingCode = `BK-${[day.getFullYear() % 100, day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, "0")).join("")}-${String(no).padStart(3, "0")}`;
    const totalAmount = services.reduce((n, [, amount]) => n + amount, 0);
    const paid = Boolean(pay) || PAID_FROM.includes(status);
    const accepted = paid || status === "AWAITING_PAYMENT";
    const acceptedAt = accepted ? shift(created, HOUR) : null;
    const confirmedAt = paid ? shift(created, 2 * HOUR) : null;
    const started = ["IN_PROGRESS", "COMPLETED"].includes(status);
    bookings.push({
      id, bookingCode, status, totalAmount, customerNote: note, createdAt: created, serviceStartAt: start, serviceEndAt: end, petCount: 1,
      customerId, customerName: customer.fullName, customerPhone: customer.phone, sitterId, sitterName: caregiver.fullName, sitterPhone: caregiver.phone,
      sitterResponseDeadline: new Date(Math.min(new Date(created).getTime() + DAY, new Date(start).getTime())).toISOString(),
      acceptedAt, paymentExpiresAt: accepted ? new Date(Math.min(new Date(acceptedAt).getTime() + 12 * HOUR, new Date(start).getTime() - 2 * HOUR)).toISOString() : null,
      confirmedAt, freeCancelUntil: paid ? new Date(Math.min(new Date(start).getTime(), Math.max(new Date(start).getTime() - DAY, new Date(confirmedAt).getTime() + HOUR / 2))).toISOString() : null,
      sitterStartAt: started ? start : null, sitterCompletedAt: status === "COMPLETED" ? end : null,
      rejectedAt: null, expiredAt: null, cancelledAt: null, cancelledBy: null, cancelReason: null, isLateCancellation: false,
      details: services.map(([serviceType, subtotalAmount], i) => ({ id: `${id}-${i}`, serviceType, startDate: start, endDate: serviceType === "BOARDING" ? end : start, units: 1, subtotalAmount })),
      careLogs: logs.map(([hours, activityType, description, mediaUrls = []], i) => ({ id: `${id}-log-${i}`, activityType, description, mediaUrls, loggedAt: shift(start, hours * HOUR) })),
      ...more,
    });
    if (!paid) return;
    const settled = status === "COMPLETED" ? { settlementType: "COMPLETED", platformFee: totalAmount * 0.1, sitterEarning: totalAmount * 0.9, settledAt: end, payoutAvailableAt: shift(end, 3 * DAY) } : {};
    payment(id, { no, status: "SUCCESS", createdAt: shift(confirmedAt, -5 * 60e3), paidAt: confirmedAt, ...settled, ...pay });
  }

  function payment(bookingId, { no, status, createdAt, ...more }) {
    const b = bookings.find((x) => x.id === bookingId);
    const done = ["SUCCESS", "DUPLICATE", "ORPHANED"].includes(status);
    const ref = `PM${String(no).padStart(6, "0")}`;
    payments.push({
      id: `payment-${no}`, bookingId, bookingCode: b.bookingCode, payerId: b.customerId, sitterId: b.sitterId, amount: b.totalAmount, paymentMethod: "VNPAY",
      vnpTxnRef: ref, vnpTransactionNo: done ? `1400${1000 + no}` : null, vnpResponseCode: done ? "00" : status === "FAILED" ? "24" : null, vnpBankCode: status === "PENDING" ? null : "NCB",
      rawIpn: status === "PENDING" ? null : JSON.stringify({ vnp_TxnRef: ref, vnp_Amount: b.totalAmount * 100, vnp_ResponseCode: done ? "00" : "24", vnp_BankCode: "NCB" }, null, 2),
      status, createdAt, linkExpiresAt: shift(createdAt, 15 * 60e3), paidAt: null, settlementType: null, refundAmount: 0, platformFee: 0, sitterEarning: 0, sitterPenaltyAmount: 0,
      settledAt: null, payoutAvailableAt: null, payoutStatus: "NONE", payoutPaidAt: null, payoutTransferRef: null, payoutPaidByAdminId: null,
      disputeReason: null, disputedAt: null, disputeNote: null, ...more,
    });
  }

  function refund(no, reason, status, amount, requestedAt, more) {
    const p = payments.find((x) => x.id === `payment-${no}`);
    refunds.push({
      id: `refund-${no}`, bookingId: p.bookingId, bookingCode: p.bookingCode, paymentTransactionId: p.id, payerId: p.payerId, payerName: userOf(p.payerId).fullName,
      amount, reason, status, method: "BANK_TRANSFER", refundBankInfo: null, transferRef: null, failureReason: null, processedByAdminId: null, requestedAt, completedAt: null, ...more,
    });
  }
  const PAID = (paidAt, ref, by = "quan-tri") => ({ payoutStatus: "PAID", payoutPaidAt: paidAt, payoutTransferRef: ref, payoutPaidByAdminId: by });
  const LOGS = [
    [0.2, "CHECK_IN", "Đã đón bé, bé khỏe và chịu chơi."],
    [3, "FEED", "Bé ăn hết khẩu phần hạt chủ mang theo.", ["/sitters/living1.jpg"]],
    [6, "PLAY", "Chơi bóng ngoài sân khoảng 30 phút.", ["/sitters/terrace.jpg"]],
  ];

  // Đơn đang mở
  book(1, "anh-thu", "lan-anh", "PENDING_SITTER", { created: ago(2), start: at(4, 9), end: at(6, 9), services: [["BOARDING", 440000]], note: "Bé hơi nhát, cần thời gian làm quen." });
  book(2, "tuan-kiet", "duc-minh", "PENDING_SITTER", { created: ago(5), start: at(3, 15), end: at(3, 17), services: [["GROOMING", 180000]] });
  book(3, "gia-bao", "minh-tuan", "AWAITING_PAYMENT", { created: ago(4), start: at(5, 8), end: at(8, 8), services: [["BOARDING", 840000], ["WALKING", 90000]] });
  payment("booking-3", { no: 103, status: "FAILED", createdAt: ago(2) });
  payment("booking-3", { no: 104, status: "PENDING", createdAt: ago(0.1) });
  book(4, "thao-vy", "thu-ha", "CONFIRMED", { created: ago(30), start: at(2, 9), end: at(2, 11), services: [["GROOMING", 140000], ["DROP_IN", 60000]] });
  payment("booking-4", { no: 105, status: "DUPLICATE", createdAt: ago(27.8), paidAt: ago(27.7) });
  book(5, "quynh-nhu", "ngoc-mai", "CONFIRMED", { created: ago(52), start: at(3, 8), end: at(5, 18), services: [["BOARDING", 360000]], note: "Bé dị ứng thịt gà." });
  book(6, "hai-dang", "minh-tuan", "CONFIRMED", { created: ago(20), start: at(6, 7), end: at(6, 9), services: [["WALKING", 90000]] });
  book(7, "anh-thu", "duc-minh", "IN_PROGRESS", { created: at(-4, 10), start: at(-1, 8), end: at(2, 8), services: [["BOARDING", 600000]], logs: LOGS });
  book(8, "gia-bao", "bich-van", "IN_PROGRESS", { created: at(-5, 16), start: at(-2, 9), end: at(1, 18), services: [["BOARDING", 570000], ["WALKING", 65000]], logs: LOGS });

  // Hoàn thành: đang giữ 3 ngày
  book(9, "hai-dang", "lan-anh", "COMPLETED", { created: at(-4, 9), start: at(-1, 8), end: at(-1, 17), services: [["WALKING", 70000], ["DROP_IN", 80000]], logs: LOGS, pay: { payoutStatus: "HOLDING" } });
  book(10, "thao-vy", "minh-tuan", "COMPLETED", { created: at(-6, 11), start: at(-3, 8), end: at(-1, 10), services: [["BOARDING", 560000], ["GROOMING", 200000]], logs: LOGS, pay: { payoutStatus: "HOLDING" } });
  book(11, "tuan-kiet", "ngoc-mai", "COMPLETED", { created: at(-5, 13), start: at(-2, 9), end: at(-2, 11), services: [["DROP_IN", 55000]], logs: LOGS.slice(0, 1), pay: { payoutStatus: "HOLDING" } });
  // Có khiếu nại
  book(12, "quynh-nhu", "duc-minh", "COMPLETED", { created: at(-6, 9), start: at(-3, 8), end: at(-2, 18), services: [["BOARDING", 400000], ["GROOMING", 160000]], logs: LOGS.slice(0, 2), pay: { payoutStatus: "DISPUTED", disputedAt: ago(26), disputeReason: "Dịch vụ tắm chưa làm nhưng đơn vẫn bấm hoàn thành. Bé về nhà lông còn bẩn, mình có chụp hình lại." } });
  book(13, "anh-thu", "thu-ha", "COMPLETED", { created: at(-7, 15), start: at(-3, 9), end: at(-3, 15), services: [["DROP_IN", 120000], ["GROOMING", 140000]], logs: LOGS, pay: { payoutStatus: "DISPUTED", disputedAt: ago(8), disputeReason: "Bảo mẫu tới trễ hơn 2 tiếng so với giờ hẹn." } });
  // Chờ chi trả
  book(14, "gia-bao", "lan-anh", "COMPLETED", { created: at(-10, 9), start: at(-7, 8), end: at(-4, 9), services: [["BOARDING", 660000]], logs: LOGS, pay: { payoutStatus: "READY_FOR_PAYOUT" } });
  book(15, "quynh-nhu", "lan-anh", "COMPLETED", { created: at(-8, 14), start: at(-5, 7), end: at(-5, 9), services: [["WALKING", 140000]], logs: LOGS.slice(0, 1), pay: { payoutStatus: "READY_FOR_PAYOUT" } });
  book(16, "hai-dang", "minh-tuan", "COMPLETED", { created: at(-9, 10), start: at(-6, 13), end: at(-6, 16), services: [["GROOMING", 200000], ["WALKING", 90000]], logs: LOGS.slice(0, 2), pay: { payoutStatus: "READY_FOR_PAYOUT" } });
  book(17, "thao-vy", "bich-van", "COMPLETED", { created: at(-11, 9), start: at(-8, 9), end: at(-5, 11), services: [["BOARDING", 420000], ["DROP_IN", 55000]], logs: LOGS, pay: { payoutStatus: "READY_FOR_PAYOUT" } });
  book(18, "tuan-kiet", "thu-ha", "COMPLETED", { created: at(-12, 8), start: at(-9, 9), end: at(-6, 10), services: [["BOARDING", 390000]], logs: LOGS, pay: { payoutStatus: "READY_FOR_PAYOUT", disputedAt: at(-5, 9), disputeReason: "Bảo mẫu ít gửi ảnh trong lúc giữ bé.", disputeNote: "Nhật ký có đủ hoạt động và ảnh mỗi ngày, dịch vụ đã làm đúng như đơn." } });
  // Đã trả và đã xử khách thắng
  book(19, "anh-thu", "ngoc-mai", "COMPLETED", { created: at(-16, 9), start: at(-13, 8), end: at(-11, 9), services: [["BOARDING", 240000]], logs: LOGS, pay: PAID(at(-7, 10), "FT-MAU-0001") });
  book(20, "hai-dang", "duc-minh", "COMPLETED", { created: at(-15, 9), start: at(-12, 14), end: at(-12, 16), services: [["GROOMING", 180000], ["WALKING", 60000]], logs: LOGS.slice(0, 1), pay: PAID(at(-7, 10, 20), "FT-MAU-0002", "ho-tro") });
  book(21, "gia-bao", "minh-tuan", "COMPLETED", { created: at(-22, 9), start: at(-18, 8), end: at(-14, 9), services: [["BOARDING", 1120000]], logs: LOGS, pay: PAID(at(-9, 15), "FT-MAU-0003") });
  book(22, "thao-vy", "lan-anh", "COMPLETED", { created: at(-14, 9), start: at(-10, 9), end: at(-9, 9), services: [["BOARDING", 220000]], logs: LOGS.slice(0, 1), pay: { payoutStatus: "CANCELLED", platformFee: 0, sitterEarning: 0, refundAmount: 220000, disputedAt: at(-8, 9), disputeReason: "Bé bị nhốt lồng suốt, không đúng như mô tả.", disputeNote: "Bảo mẫu xác nhận không cho bé ra ngoài. Hoàn toàn bộ tiền cho khách." } });

  // Đơn đã đóng
  book(23, "my-duyen", "ngoc-mai", "REJECTED", { created: at(-9, 10), start: at(-6, 9), end: at(-6, 11), services: [["DROP_IN", 55000]], rejectedAt: at(-9, 14) });
  book(24, "tuan-kiet", "lan-anh", "EXPIRED", { created: at(-7, 9), start: at(-4, 9), end: at(-3, 9), services: [["BOARDING", 220000]], acceptedAt: at(-7, 10), paymentExpiresAt: at(-7, 22), expiredAt: at(-7, 22) });
  payment("booking-24", { no: 124, status: "ORPHANED", createdAt: at(-7, 21, 50), paidAt: at(-7, 22, 4) });
  book(25, "hai-dang", "thu-ha", "CANCELLED", { created: at(-6, 9), start: at(-2, 9), end: at(0, 9), services: [["BOARDING", 260000]], cancelledAt: at(-3, 20), cancelledBy: "CUSTOMER", cancelReason: "Đổi lịch công tác.", isLateCancellation: true, pay: { settlementType: "CUSTOMER_CANCEL_LATE", settledAt: at(-3, 20), refundAmount: 247000, platformFee: 13000 } });
  book(26, "quynh-nhu", "bich-van", "CANCELLED", { created: at(-8, 9), start: at(-3, 9), end: at(-2, 9), services: [["BOARDING", 190000]], cancelledAt: at(-6, 9), cancelledBy: "SITTER", cancelReason: "Bảo mẫu bị ốm.", pay: { settlementType: "SITTER_CANCEL", settledAt: at(-6, 9), refundAmount: 190000, payoutStatus: "CANCELLED" } });
  book(27, "anh-thu", "minh-tuan", "CANCELLED", { created: at(-5, 9), start: at(1, 9), end: at(3, 9), services: [["BOARDING", 560000]], cancelledAt: at(-2, 11), cancelledBy: "ADMIN", cancelReason: "Không liên lạc được với bảo mẫu.", pay: { settlementType: "ADMIN_CANCEL", settledAt: at(-2, 11), refundAmount: 560000, payoutStatus: "CANCELLED" } });

  refund(25, "CANCELLATION", "PENDING", 247000, at(-3, 20), { refundBankInfo: "ACB, 0000 3333 01, LY HAI DANG" });
  refund(27, "CANCELLATION", "PENDING", 560000, at(-2, 11));
  refund(105, "DUPLICATE_PAYMENT", "PENDING", 200000, ago(27.7), { refundBankInfo: "Vietcombank, 0000 3333 02, DINH THAO VY" });
  refund(26, "CANCELLATION", "FAILED", 190000, at(-6, 9), { refundBankInfo: "BIDV, 0000 3333 0", failureReason: "Ngân hàng báo số tài khoản không tồn tại." });
  refund(22, "DISPUTE_REFUND", "COMPLETED", 220000, at(-7, 9), { refundBankInfo: "Vietcombank, 0000 3333 02, DINH THAO VY", transferRef: "HT-MAU-0001", processedByAdminId: "quan-tri", completedAt: at(-6, 15) });
  refund(124, "ORPHANED_PAYMENT", "COMPLETED", 220000, at(-7, 22, 4), { method: "VNPAY_REFUND", transferRef: "HT-MAU-0002", processedByAdminId: "ho-tro", completedAt: at(-5, 11) });

  const category = (id, name, slug, description, displayOrder, more) => ({ id, name, slug, description, displayOrder, isActive: true, ...more });
  const animalCategories = [
    category("cho", "Chó", "cho", "Các giống chó cảnh và chó nuôi gia đình", 1),
    category("meo", "Mèo", "meo", "Các giống mèo cảnh và mèo nhà", 2),
    category("chim", "Chim cảnh", "chim-canh", "Các loài chim cảnh nuôi trong lồng", 3, { isActive: false }),
    category("hamster", "Hamster", "hamster", "Chuột Hamster và thú nhỏ", 4),
    category("tho", "Thỏ cảnh", "tho-canh", "Các giống thỏ kiểng nuôi trong nhà", 5),
  ];
  const newsCategories = [
    category("cam-nang", "Cẩm nang chăm sóc", "cam-nang-cham-soc", "Hướng dẫn chăm sóc thú cưng hằng ngày", 1),
    category("dinh-duong", "Dinh dưỡng", "dinh-duong", "Kiến thức khẩu phần ăn cho thú cưng", 2),
    category("suc-khoe", "Sức khỏe thú cưng", "suc-khoe-thu-cung", "Tiêm phòng và phòng ngừa bệnh lý", 3),
    category("pawmew", "Tin tức PawMew", "tin-tuc-pawmew", "Thông báo và cập nhật từ hệ thống", 4),
  ];
  const article = (id, title, slug, newsCategoryId, animalCategoryId, status, days, viewCount, summary, more) => ({
    id, title, slug, newsCategoryId, animalCategoryId, status, viewCount, summary, isFeatured: false, thumbnailUrl: "", contentHtml: `<p>${summary}</p>`,
    publishedAt: status === "DRAFT" ? null : at(-days, 9), createdAt: at(-days - 1, 16), updatedAt: at(-days, 9), ...more,
  });
  const news = [
    article("tin-1", "Chuẩn bị gì trước khi gửi chó đi trông giữ?", "chuan-bi-gi-truoc-khi-gui-cho", "cam-nang", "cho", "PUBLISHED", 3, 1284, "Danh sách đồ dùng, giấy tiêm phòng và thói quen nên dặn trước bảo mẫu.", { isFeatured: true }),
    article("tin-2", "Mèo bỏ ăn khi xa chủ: nên làm gì?", "meo-bo-an-khi-xa-chu", "suc-khoe", "meo", "PUBLISHED", 8, 967, "Cách giúp mèo quen chỗ mới và khi nào cần đưa đi thú y."),
    article("tin-3", "Chọn hạt cho chó theo độ tuổi", "chon-hat-cho-cho-theo-do-tuoi", "dinh-duong", "cho", "PUBLISHED", 15, 742, "Khác nhau giữa hạt cho chó con, chó trưởng thành và chó già."),
    article("tin-4", "PawMew giữ tiền 3 ngày để bảo vệ khách hàng", "pawmew-giu-tien-3-ngay", "pawmew", null, "DRAFT", 1, 0, "Giải thích cách giữ tiền và gửi khiếu nại sau khi đơn hoàn thành."),
    article("tin-5", "Lịch hoạt động dịp lễ năm trước", "lich-hoat-dong-dip-le-nam-truoc", "pawmew", null, "ARCHIVED", 120, 2310, "Thông báo lịch hỗ trợ khách hàng trong dịp lễ."),
  ];

  const permissions = [
    ["BOOKING_CREATE", "Tạo và hủy đơn của mình"],
    ["BOOKING_HANDLE", "Nhận, từ chối và thực hiện đơn được đặt"],
    ["KYC_REVIEW", "Duyệt hoặc từ chối hồ sơ bảo mẫu"],
    ["USER_MANAGE", "Tạm ngưng, khóa và mở lại tài khoản"],
    ["PAYOUT_MANAGE", "Phân xử khiếu nại và chi trả bảo mẫu"],
    ["REFUND_MANAGE", "Hoàn tiền cho khách"],
    ["NEWS_MANAGE", "Viết, đăng và xóa tin tức"],
  ].map(([name, description]) => ({ name, description }));
  const roles = [
    { name: "ADMIN", description: "Toàn quyền quản trị hệ thống", permissions: permissions.slice(2).map((p) => p.name) },
    { name: "PET_SITTER", description: "Bảo mẫu đã được duyệt hồ sơ", permissions: ["BOOKING_CREATE", "BOOKING_HANDLE"] },
    { name: "CUSTOMER", description: "Khách hàng đặt dịch vụ", permissions: ["BOOKING_CREATE"] },
  ];

  const codeOf = (no) => bookings.find((b) => b.id === `booking-${no}`).bookingCode;
  const notice = (id, type, title, content, referenceType, referenceId, hours, isRead = false) => ({ id, type, title, content, referenceType, referenceId, isRead, createdAt: ago(hours) });
  const notifications = [
    notice("tb-1", "SYSTEM", "Khách gửi khiếu nại", `Đơn ${codeOf(13)} đang chờ phân xử.`, "PAYMENT", "payment-13", 8),
    notice("tb-2", "SYSTEM", "Hồ sơ bảo mẫu mới", "Bùi Thanh Tùng vừa gửi hồ sơ chờ duyệt.", "SITTER_PROFILE", "thanh-tung", 9),
    notice("tb-3", "REFUND_REQUESTED", "Có phiếu hoàn tiền mới", `Khách trả trùng cho đơn ${codeOf(4)}.`, "REFUND", "refund-105", 27.7),
    notice("tb-4", "BOOKING_CANCELLED", "Đơn bị hủy", `Đơn ${codeOf(25)} bị khách hủy sát giờ.`, "BOOKING", "booking-25", 60, true),
  ];

  return { users, sitters, bookings, payments, refunds, news, newsCategories, animalCategories, roles, permissions, notifications };
}
