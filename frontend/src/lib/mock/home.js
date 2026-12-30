// DỮ LIỆU MẪU: giá, địa chỉ, đánh giá đều là bịa để dựng giao diện. Thay bằng dữ liệu thật/API sau.
export const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/#dich-vu", label: "Dịch vụ" },
  { href: "/#quy-trinh", label: "Quy trình" },
  { href: "/#ve-chung-toi", label: "Về chúng tôi" },
  { href: "/#lien-he", label: "Liên hệ" },
];

// id trùng với serviceType trong báo cáo (BOARDING | WALKING | GROOMING | DROP_IN); giá lấy từ PRICING ở dưới
export const SERVICES = [
  { id: "BOARDING", slug: "luu-tru", art: "hotel", name: "Lưu trú qua đêm", color: "bg-peach", summary: "Bé ở lại nhà bảo mẫu, được trông cả ngày lẫn đêm.", details: ["Bé ở lại nhà bảo mẫu qua đêm", "Được trông cả ngày lẫn đêm", "Nhận ảnh và nhật ký chăm sóc ngay trong đơn"] },
  { id: "WALKING", slug: "dat-dao", art: "day", name: "Dắt dạo", color: "bg-mint", summary: "Bảo mẫu đến nhà đón bé đi dạo rồi đưa về.", details: ["Bảo mẫu đến tận nhà đón bé", "Dắt dạo theo ca, khoảng 60 phút", "Đưa bé về nhà an toàn"] },
  { id: "GROOMING", slug: "cham-soc", art: "bath", name: "Tắm và chăm sóc", color: "bg-lilac", summary: "Tắm thơm, sấy khô, cắt móng, vệ sinh tai.", details: ["Tắm, sấy khô và chải lông", "Cắt móng, vệ sinh tai", "Thực hiện tại nhà bảo mẫu"] },
  { id: "DROP_IN", slug: "ghe-tham", art: "long", name: "Ghé thăm tại nhà", color: "bg-pink", summary: "Bảo mẫu ghé nhà cho ăn, dọn vệ sinh và chơi với bé.", details: ["Cho ăn, thay nước, dọn vệ sinh", "Chơi với bé và gửi ảnh cập nhật", "Hợp khi bạn vắng nhà vài tiếng"] },
];

export const STEPS = [
  { title: "Chọn dịch vụ", text: "Chọn bảo mẫu và dịch vụ phù hợp.", color: "bg-peach" },
  { title: "Kể về bé", text: "Tên, giống, thói quen, thuốc, dị ứng.", color: "bg-pink" },
  { title: "Xác nhận lịch", text: "Chọn ngày gửi, ngày đón và xem chi phí.", color: "bg-lilac" },
  { title: "An tâm gửi bé", text: "Mang bé tới, hoặc để PawMew đón.", color: "bg-mint" },
];

export const REVIEWS = [
  { owner: "Minh Anh", pet: "cat", petName: "mèo Mochi", stars: 5, color: "bg-peach", text: "Về quê 9 ngày mà tối nào cũng có ảnh. Mochi về không sụt ký nào." },
  { owner: "Quốc Huy", pet: "dog", petName: "cún Bơ", stars: 5, color: "bg-mint", text: "Bơ nhát người lạ, vậy mà hôm đón còn quyến luyến chưa chịu về." },
  { owner: "Thu Trang", pet: "cat", petName: "mèo Mướp", stars: 4, color: "bg-lilac", text: "Bé ăn kiêng được làm đúng dặn dò. Mong có thêm khung giờ đón buổi tối." },
];

export const CONTACT = {
  address: "123 Đường Mèo Mướp, Phường Xuân Hòa, TP. Hồ Chí Minh",
  phone: "0900 000 000",
  email: "xinchao@pawmew.example",
  hours: "7:00 – 20:00, cả tuần",
};

// DỮ LIỆU MẪU cho mục Bảng giá: thực tế là min/max của sitter_services.basePrice theo (serviceType, animalCategory)
export const ANIMALS = [
  { id: "dog", name: "Chó" },
  { id: "cat", name: "Mèo" },
  { id: "small", name: "Thú nhỏ" },
];

export const PRICING = [
  {
    id: "BOARDING", art: "hotel", name: "Lưu trú qua đêm", color: "bg-peach", unit: "đêm", where: "Tại nhà bảo mẫu",
    note: "Bé ở lại nhà bảo mẫu, được trông cả ngày lẫn đêm.",
    range: { dog: [150000, 300000], cat: [100000, 220000], small: [60000, 120000] },
    duration: null, maxWeight: { dog: 30, cat: 10, small: 3 },
  },
  {
    id: "WALKING", art: "day", name: "Dắt dạo", color: "bg-mint", unit: "lượt", where: "Tại nhà khách",
    note: "Bảo mẫu đến nhà đón bé đi dạo rồi đưa về.",
    range: { dog: [50000, 100000], cat: null, small: null },
    duration: 60, maxWeight: { dog: 30, cat: null, small: null },
  },
  {
    id: "GROOMING", art: "bath", name: "Tắm và chăm sóc", color: "bg-lilac", unit: "lượt", where: "Tại nhà bảo mẫu",
    note: "Tắm, sấy, cắt móng, vệ sinh tai.",
    range: { dog: [120000, 250000], cat: [100000, 200000], small: [50000, 90000] },
    duration: 90, maxWeight: { dog: 25, cat: 8, small: 3 },
  },
  {
    id: "DROP_IN", art: "long", name: "Ghé thăm tại nhà", color: "bg-pink", unit: "lượt", where: "Tại nhà khách",
    note: "Bảo mẫu ghé cho ăn, dọn vệ sinh và chơi với bé.",
    range: { dog: [60000, 120000], cat: [50000, 100000], small: [40000, 80000] },
    duration: 30, maxWeight: { dog: 30, cat: 10, small: 3 },
  },
];

export const formatVnd = (value) => `${value.toLocaleString("vi-VN")}đ`;

export const ABOUT_POINTS = [
  { icon: "shield", title: "Bảo mẫu được xác minh", text: "Hồ sơ và giấy tờ được Admin duyệt (KYC) trước khi nhận đơn.", color: "bg-peach" },
  { icon: "camera", title: "Theo dõi từng ngày", text: "Xem nhật ký và ảnh chăm sóc ngay trong đơn của bạn.", color: "bg-mint" },
  { icon: "check", title: "Thanh toán rõ ràng", text: "Thanh toán qua VNPay, hoàn tiền minh bạch khi hủy đơn.", color: "bg-lilac" },
  { icon: "star", title: "Đánh giá thật", text: "Chỉ khách đã hoàn tất đơn mới được chấm sao cho bảo mẫu.", color: "bg-pink" },
];

// DỮ LIỆU MẪU: thực tế lấy từ số bảo mẫu VERIFIED, đơn COMPLETED và rating trung bình
export const ABOUT_STATS = [
  { value: "120+", label: "Bảo mẫu đã duyệt" },
  { value: "2.400+", label: "Đơn hoàn tất" },
  { value: "4,8/5", label: "Điểm đánh giá" },
];

// Giá thấp nhất của một dịch vụ trên mọi loài (dữ liệu mẫu)
export const startingPrice = (serviceId) => {
  const item = PRICING.find((entry) => entry.id === serviceId);
  const mins = Object.values(item.range).filter(Boolean).map((range) => range[0]);
  return { amount: Math.min(...mins), unit: item.unit };
};

// Quy trình đơn + dòng tiền, theo "Đặc tả luồng nghiệp vụ & trạng thái" (Booking.status, payment_transactions)
export const FLOW = {
  customer: {
    label: "Chủ thú cưng",
    steps: [
      { title: "Gửi yêu cầu đặt lịch", text: "Chọn bảo mẫu, một hoặc nhiều dịch vụ và các bé tham gia.", status: "Chờ bảo mẫu", color: "bg-peach" },
      { title: "Bảo mẫu chấp nhận", text: "Chỗ của bạn được giữ tối đa 12 giờ để bạn kịp thanh toán.", status: "Chờ thanh toán", color: "bg-pink" },
      { title: "Thanh toán qua VNPay", text: "Mỗi link có hiệu lực 15 phút. Hết hạn thì tạo lại link mới, không mất chỗ.", status: "Đã xác nhận", color: "bg-lilac" },
      { title: "Bảo mẫu chăm bé", text: "Xem ảnh và nhật ký chăm sóc ngay trong đơn, theo thời gian thực.", status: "Đang chăm sóc", color: "bg-mint" },
      { title: "Hoàn thành và đánh giá", text: "Bạn có 3 ngày để kiểm tra. Có vấn đề gì, PawMew sẽ hỗ trợ bạn.", status: "Hoàn thành", color: "bg-peach" },
    ],
    promises: [
      { icon: "clock", title: "Giữ chỗ 12 giờ", text: "Bảo mẫu chấp nhận xong, lịch được khóa cho riêng bạn.", color: "bg-peach" },
      { icon: "shield", title: "Tiền được giữ an toàn", text: "Bảo mẫu chỉ nhận tiền sau khi dịch vụ hoàn thành và bạn đã có thời gian kiểm tra.", color: "bg-mint" },
      { icon: "calendar", title: "Hủy đơn minh bạch", text: "Hủy sớm được hoàn tiền đầy đủ. Hủy sát giờ hoàn theo quy định.", color: "bg-lilac" },
      { icon: "check", title: "Trả nhầm vẫn được hoàn", text: "Nếu lỡ trả hai lần hoặc trả trễ, khoản tiền sẽ được hoàn lại cho bạn.", color: "bg-pink" },
    ],
  },
  sitter: {
    label: "Bảo mẫu",
    steps: [
      { title: "Nhận đơn mới", text: "Có thông báo khi khách đặt lịch. Chấp nhận hoặc từ chối trước hạn phản hồi.", status: "Chờ bảo mẫu", color: "bg-peach" },
      { title: "Lịch được giữ chỗ", text: "Khi bạn chấp nhận, lịch bị khóa để không bao giờ bị đặt trùng.", status: "Chờ thanh toán", color: "bg-pink" },
      { title: "Check-in và chăm sóc", text: "Tới giờ bấm bắt đầu, cập nhật ảnh và nhật ký cho chủ bé.", status: "Đang chăm sóc", color: "bg-lilac" },
      { title: "Bấm hoàn thành", text: "Bạn xác nhận đã chăm xong, hệ thống ghi nhận thu nhập của đơn này.", status: "Hoàn thành", color: "bg-mint" },
      { title: "Chờ khách xác nhận", text: "Khách có 3 ngày để kiểm tra. Không có phản hồi nào thì thu nhập sẵn sàng chuyển cho bạn.", status: "Chờ xác nhận", color: "bg-peach" },
      { title: "Nhận tiền", text: "Thu nhập được chuyển về tài khoản ngân hàng bạn đã đăng ký.", status: "Đã thanh toán", color: "bg-pink" },
    ],
    promises: [
      { icon: "star", title: "Thu nhập minh bạch", text: "Mỗi đơn hoàn thành đều được ghi nhận rõ ràng, bạn nhận đúng phần của mình.", color: "bg-peach" },
      { icon: "calendar", title: "Lịch không bị trùng", text: "Mỗi khung giờ chỉ nhận một đơn, bạn tự đặt ngày nghỉ.", color: "bg-mint" },
      { icon: "shield", title: "Luôn có hỗ trợ", text: "Khi có thắc mắc từ phía khách, PawMew sẽ hỗ trợ giải quyết công bằng cho cả hai bên.", color: "bg-lilac" },
      { icon: "check", title: "Theo dõi thu nhập dễ dàng", text: "Xem từng khoản: đang chờ, sẵn sàng và đã thanh toán.", color: "bg-pink" },
    ],
  },
};
