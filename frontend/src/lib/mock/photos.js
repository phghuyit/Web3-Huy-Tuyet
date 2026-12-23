// ẢNH CHỤP THẬT từ Unsplash (giấy phép Unsplash: dùng miễn phí, không cần ghi nguồn), chỉ để dựng giao diện mẫu.
// Đường dẫn ảnh trực tiếp images.unsplash.com, cắt sẵn kích thước bằng tham số của Unsplash.
// Tên người trong dữ liệu mẫu là bịa, không phải tên của người trong ảnh.
// TODO (nối backend): thay bằng ảnh thật người dùng tải lên (avatar, facilityPhotoUrls của SitterProfile...)

export const unsplash = (id, w = 400, h = w) => `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&crop=faces,entropy&auto=format&q=70`;

// Bảo mẫu (tài khoản đang đăng nhập)
export const SITTER_PHOTOS = {
  avatar: "photo-1606161902041-607a6899d630", // người bế mèo
  cover: "photo-1601758177266-bc599de87707", // người ngồi cùng chó và mèo
};

// Khách hàng: ảnh người cùng thú cưng
export const CUSTOMER_PHOTOS = {
  "Thu Trang": "photo-1595290293434-555d42427e84",
  "Hoàng Nam": "photo-1522276498395-f4f68f7f8454",
  "Ngọc Hân": "photo-1493101561740-e745892775b2",
  "Thanh Hà": "photo-1553322378-eb94e5966b0c",
  "Quốc Bảo": "photo-1601931935934-17c3717239ab",
  "Minh Khoa": "photo-1521247560470-d2cbfe2f7b47",
  "Phương Linh": "photo-1628119402607-6e4bea9a9243",
};

// Thú cưng theo tên bé
export const PET_PHOTOS = {
  Mochi: "photo-1596854372745-0906a0593bca", // mèo cam trắng
  Bơ: "photo-1558788353-f76d92427f16", // golden retriever
  Miu: "photo-1536589961747-e239b2abbec2", // mèo trắng nâu
  Bông: "photo-1629740067905-bd3f515aa739", // chó nhỏ lông trắng nâu
  Lu: "photo-1518020382113-a7e8fc38eac9", // chó đen
  Mướp: "photo-1583795128727-6ec3642408f8", // mèo mướp
  Kem: "photo-1498100152307-ce63fd6c5424", // mèo tuxedo
};

// Không gian lưu trú của bảo mẫu
export const FACILITY_PHOTOS = {
  living: "photo-1765603950481-3a5879ec2ce7", // phòng khách có 2 bé mèo
  play: "photo-1545249390-6bdfa286032f", // trụ cào, đồ chơi
  eating: "photo-1787295145690-4ef1e08db667", // góc ăn có bát cao
  resting: "photo-1581888227599-779811939961", // ổ nằm của chó
  garden: "photo-1597595735637-05a49627ee29", // sân cỏ
  corner: "photo-1768432983836-84dde84cdbd9", // phòng sáng có nhà cho chó
};

// Ảnh khách gửi kèm đánh giá
export const REVIEW_PHOTOS = {
  puppyBed: "photo-1546447147-3fc2b8181a74",
  kittenToy: "photo-1691351942745-0e2858a09bf3",
};

export const customerPhoto = (name, size = 96) => (CUSTOMER_PHOTOS[name] ? unsplash(CUSTOMER_PHOTOS[name], size) : null);
export const petPhoto = (name, size = 160) => (PET_PHOTOS[name] ? unsplash(PET_PHOTOS[name], size) : null);
