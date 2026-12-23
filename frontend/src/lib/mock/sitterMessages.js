// DỮ LIỆU MẪU trang Tin nhắn của bảo mẫu. Tên khách, nội dung tin nhắn là bịa.
// TODO (nối backend): chưa có service chat. Khi có: danh sách hội thoại + lịch sử tin nhắn + gửi tin + đánh dấu đã đọc.
import { customerPhoto, petPhoto, REVIEW_PHOTOS, unsplash } from "./photos";

const MIN = 60 * 1000;
const ago = (minutes) => new Date(Date.now() - minutes * MIN).toISOString();

// from: "customer" | "sitter"; image: ảnh gửi kèm (nếu có); read: bảo mẫu đã đọc tin của khách chưa
const conversation = ({ id, customer, online, pet, booking, messages }) => ({
  id,
  customer: { name: customer, photo: customerPhoto(customer), online },
  pet: { ...pet, photo: petPhoto(pet.name) },
  booking,
  messages,
});

export const MOCK_CONVERSATIONS = [
  conversation({
    id: "c1",
    customer: "Thanh Hà",
    online: true,
    pet: { name: "Bông", animal: "dog" },
    booking: { id: "BK-4F7A21", service: "WALKING", when: "Hôm nay · 17:30 – 18:15", status: "CONFIRMED" },
    messages: [
      { id: "m1", from: "sitter", text: "Chào chị, chiều nay 17:30 em qua đón bé Bông đi dạo nha.", at: ago(180), read: true },
      { id: "m2", from: "customer", text: "Ok em. Bông hơi sợ xe máy, em đi đường trong công viên giúp chị nhé.", at: ago(150), read: true },
      { id: "m3", from: "customer", text: "Chiều nay bé Bông hơi biếng ăn nha bạn, chị để sẵn pate trong tủ.", at: ago(40), read: false },
    ],
  }),
  conversation({
    id: "c2",
    customer: "Thu Trang",
    online: false,
    pet: { name: "Mochi", animal: "cat" },
    booking: { id: "BK-7C19D2", service: "BOARDING", when: "Lưu trú 2 đêm", status: "PENDING_SITTER" },
    messages: [
      { id: "m1", from: "customer", text: "Chào bạn, mình gửi yêu cầu lưu trú cho Mochi rồi nha.", at: ago(20), read: false },
      { id: "m2", from: "customer", text: "Bé hơi nhát người lạ, mấy giờ đầu chắc sẽ trốn dưới gầm giường 😅", at: ago(18), read: false },
    ],
  }),
  conversation({
    id: "c3",
    customer: "Quốc Bảo",
    online: true,
    pet: { name: "Lu", animal: "dog" },
    booking: { id: "BK-1D60C9", service: "BOARDING", when: "Đang lưu trú · ngày 2/3", status: "IN_PROGRESS" },
    messages: [
      { id: "m1", from: "customer", text: "Lu ngủ có ngoan không em?", at: ago(60 * 14), read: true },
      { id: "m2", from: "sitter", text: "Ngoan lắm anh, tối qua bé ngủ ngay ở ổ cạnh sofa luôn.", at: ago(60 * 13), read: true },
      { id: "m3", from: "sitter", text: "Ảnh sáng nay nè anh.", image: unsplash(REVIEW_PHOTOS.puppyBed, 480, 360), at: ago(60 * 3), read: true },
      { id: "m4", from: "customer", text: "Dễ thương quá, cảm ơn em nhiều!", at: ago(60 * 2), read: true },
    ],
  }),
  conversation({
    id: "c4",
    customer: "Ngọc Hân",
    online: false,
    pet: { name: "Miu", animal: "cat" },
    booking: { id: "BK-5E31B7", service: "DROP_IN", when: "Ghé thăm 2 lượt", status: "AWAITING_PAYMENT" },
    messages: [
      { id: "m1", from: "sitter", text: "Em đã nhận đơn ghé thăm bé Miu rồi ạ. Chị thanh toán trong 12 giờ để giữ lịch nha.", at: ago(60 * 5), read: true },
      { id: "m2", from: "customer", text: "Ok em, tối nay chị thanh toán.", at: ago(60 * 4), read: true },
    ],
  }),
  conversation({
    id: "c5",
    customer: "Minh Khoa",
    online: false,
    pet: { name: "Mướp", animal: "cat" },
    booking: { id: "BK-8B22A4", service: "GROOMING", when: "Đã hoàn thành", status: "COMPLETED" },
    messages: [
      { id: "m1", from: "customer", text: "Mướp thơm phức luôn, lần sau mình đặt tiếp nhé!", at: ago(60 * 24 * 3), read: true },
      { id: "m2", from: "sitter", text: "Dạ cảm ơn anh, hẹn gặp lại bé Mướp ạ 🐱", at: ago(60 * 24 * 3 - 30), read: true },
    ],
  }),
];

// Biểu tượng cảm xúc gợi ý trong ô soạn tin
export const QUICK_EMOJIS = ["😊", "🥰", "👍", "🐶", "🐱", "🐾", "❤️", "🙏"];
