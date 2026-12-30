// DỮ LIỆU MẪU bảo mẫu: tên, địa chỉ, giá, đánh giá đều là bịa. Thực tế lấy từ sitter_profiles (kyc_status = VERIFIED) + sitter_services.
// services[].animal khớp ANIMALS ("dog" | "cat" | "small"); type khớp serviceType (BOARDING | WALKING | GROOMING | DROP_IN)
// Ảnh đại diện: public/avatars/<id>.jpg (chân dung mẫu từ Unsplash, chỉ để dựng giao diện).
// photos: ảnh nhà / không gian lưu trú của bảo mẫu (ảnh mẫu từ Unsplash, license Unsplash, để dựng giao diện; thay bằng facility_photo_urls thật)
export const SITTERS = [
  {
    id: "lan-anh", photos: ["/sitters/house2.jpg","/sitters/living1.jpg","/sitters/terrace.jpg"], name: "Lan Anh", pet: "dog", color: "bg-peach", province: "Thành phố Hồ Chí Minh", ward: "Phường Xuân Hòa",
    experienceYears: 5, rating: 4.9, ratingCount: 128, offDays: [0],
    bio: "Mình nuôi chó mèo từ nhỏ và từng làm phụ tá phòng khám thú y. Nhà có sân riêng, bé nào qua cũng được dạo chơi mỗi ngày.",
    certifications: "Chứng chỉ chăm sóc thú cưng cơ bản",
    services: [
      { type: "BOARDING", animal: "dog", price: 220000 }, { type: "BOARDING", animal: "cat", price: 150000 },
      { type: "WALKING", animal: "dog", price: 70000 }, { type: "DROP_IN", animal: "dog", price: 80000 }, { type: "DROP_IN", animal: "cat", price: 70000 },
    ],
    reviews: [
      { owner: "Minh Anh", stars: 5, text: "Chị gửi ảnh mỗi tối, bé về vẫn khỏe và vui." },
      { owner: "Quốc Huy", stars: 5, text: "Nhà sạch, có sân cho bé chạy. Sẽ gửi lại." },
    ],
  },
  {
    id: "thu-ha", photos: ["/sitters/living2.jpg","/sitters/bedroom.jpg","/sitters/bedroom2.jpg"], name: "Thu Hà", pet: "cat", color: "bg-mint", province: "Thành phố Hồ Chí Minh", ward: "Phường Tân Mỹ",
    experienceYears: 3, rating: 4.8, ratingCount: 76, offDays: [6, 0],
    bio: "Chuyên chăm mèo và thú nhỏ. Nhà yên tĩnh, có phòng riêng cho từng bé nên bé nhát cũng yên tâm.",
    certifications: null,
    services: [
      { type: "BOARDING", animal: "cat", price: 130000 }, { type: "BOARDING", animal: "small", price: 80000 },
      { type: "GROOMING", animal: "cat", price: 140000 }, { type: "GROOMING", animal: "small", price: 60000 },
      { type: "DROP_IN", animal: "cat", price: 60000 }, { type: "DROP_IN", animal: "small", price: 50000 },
    ],
    reviews: [{ owner: "Thu Trang", stars: 5, text: "Bé Mướp nhà mình ăn kiêng, cô làm đúng từng dặn dò." }],
  },
  {
    id: "minh-tuan", photos: ["/sitters/house1.jpg","/sitters/living3.jpg","/sitters/balcony.jpg"], name: "Minh Tuấn", pet: "dog", color: "bg-lilac", province: "Thành phố Hồ Chí Minh", ward: "Phường Thủ Đức",
    experienceYears: 7, rating: 4.7, ratingCount: 203, offDays: [],
    bio: "Huấn luyện viên chó, quen với các bé năng động và giống lớn. Nhận dắt dạo và lưu trú cho bé dưới 30kg.",
    certifications: "Chứng chỉ huấn luyện chó cơ bản",
    services: [
      { type: "BOARDING", animal: "dog", price: 280000 }, { type: "WALKING", animal: "dog", price: 90000 },
      { type: "GROOMING", animal: "dog", price: 200000 },
    ],
    reviews: [
      { owner: "Văn Long", stars: 5, text: "Bé Husky nhà mình được dạo mỗi sáng, về ngoan hẳn." },
      { owner: "Bích Ngọc", stars: 4, text: "Anh rất tâm huyết, chỉ mong có thêm khung giờ tối." },
    ],
  },
  {
    id: "ngoc-mai", photos: ["/sitters/living2.jpg","/sitters/bedroom2.jpg","/sitters/balcony.jpg"], name: "Ngọc Mai", pet: "cat", color: "bg-pink", province: "Thành phố Hà Nội", ward: "Phường Cầu Giấy",
    experienceYears: 2, rating: 4.6, ratingCount: 41, offDays: [0],
    bio: "Nhận ghé nhà cho mèo ăn, dọn vệ sinh và chơi với bé khi bạn đi công tác. Cập nhật ảnh mỗi lần ghé.",
    certifications: null,
    services: [
      { type: "DROP_IN", animal: "cat", price: 55000 }, { type: "DROP_IN", animal: "small", price: 45000 },
      { type: "BOARDING", animal: "cat", price: 120000 },
    ],
    reviews: [{ owner: "Hải Yến", stars: 5, text: "Mai ghé đều đặn, gửi ảnh rất chi tiết." }],
  },
  {
    id: "duc-minh", photos: ["/sitters/living3.jpg","/sitters/bedroom.jpg","/sitters/house3.jpg"], name: "Đức Minh", pet: "dog", color: "bg-peach", province: "Thành phố Hà Nội", ward: "Phường Đống Đa",
    experienceYears: 4, rating: 4.9, ratingCount: 95, offDays: [6],
    bio: "Có phòng tắm riêng cho thú cưng, tắm sấy nhẹ nhàng, cắt móng và vệ sinh tai cẩn thận. Có nhận lưu trú vài đêm.",
    certifications: "Chứng chỉ chải chuốt thú cưng",
    services: [
      { type: "GROOMING", animal: "dog", price: 180000 }, { type: "GROOMING", animal: "cat", price: 160000 },
      { type: "BOARDING", animal: "dog", price: 200000 }, { type: "WALKING", animal: "dog", price: 60000 },
    ],
    reviews: [{ owner: "Phương Thảo", stars: 5, text: "Bé Poodle thơm phức, cắt tỉa rất gọn." }],
  },
  {
    id: "bich-van", photos: ["/sitters/balcony.jpg","/sitters/terrace.jpg","/sitters/living1.jpg"], name: "Bích Vân", pet: "cat", color: "bg-mint", province: "Thành phố Đà Nẵng", ward: "Phường Hải Châu",
    experienceYears: 6, rating: 4.8, ratingCount: 112, offDays: [],
    bio: "Nhà có sân thượng nhiều nắng. Nhận chó mèo và thú nhỏ lưu trú dài ngày, có giá ưu đãi từ 7 đêm.",
    certifications: null,
    services: [
      { type: "BOARDING", animal: "dog", price: 190000 }, { type: "BOARDING", animal: "cat", price: 140000 }, { type: "BOARDING", animal: "small", price: 70000 },
      { type: "DROP_IN", animal: "dog", price: 65000 }, { type: "DROP_IN", animal: "cat", price: 55000 },
    ],
    reviews: [{ owner: "Gia Bảo", stars: 5, text: "Về quê hai tuần mà vẫn yên tâm, cô nhắn tin liên tục." }],
  },
];

export const SERVICE_LABELS = {
  BOARDING: "Lưu trú qua đêm",
  WALKING: "Dắt dạo",
  GROOMING: "Tắm và chăm sóc",
  DROP_IN: "Ghé thăm tại nhà",
};
export const SERVICE_UNITS = { BOARDING: "đêm", WALKING: "lượt", GROOMING: "lượt", DROP_IN: "lượt" };

export const getSitter = (id) => SITTERS.find((sitter) => sitter.id === id);
