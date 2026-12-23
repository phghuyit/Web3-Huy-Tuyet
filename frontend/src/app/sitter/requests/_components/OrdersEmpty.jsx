import Link from "next/link";
import { CatFace, DogFace } from "@/components/art/Mascots";
import { btn } from "../../_components/overview/shared";

// Lời nhắn khi tab không có đơn
const EMPTY = {
  ALL: ["Chưa có đơn đặt dịch vụ nào", "Những yêu cầu đặt lịch mới sẽ xuất hiện tại đây nhé!"],
  PENDING: ["Không có đơn nào chờ phản hồi", "Những yêu cầu đặt lịch mới sẽ xuất hiện tại đây nhé!"],
  AWAITING: ["Không có đơn chờ thanh toán", "Đơn bạn đã chấp nhận sẽ nằm ở đây cho tới khi khách thanh toán."],
  CONFIRMED: ["Chưa có lịch sắp tới", "Đơn khách đã thanh toán sẽ hiện ở đây để bạn chuẩn bị trước."],
  IN_PROGRESS: ["Chưa có bé nào đang được chăm sóc", "Bấm Check-in ở đơn Sắp tới khi bạn bắt đầu ca chăm sóc."],
  COMPLETED: ["Chưa có đơn hoàn thành", "Các ca chăm sóc đã xong và đánh giá của khách sẽ nằm ở đây."],
  CLOSED: ["Không có đơn bị hủy", "Tuyệt! Chưa có đơn nào bị hủy, từ chối hay quá hạn."],
};

// elsewhere: các tab khác đang có đơn khớp bộ lọc [{ id, label, count }], hiện nút chuyển nhanh
export default function OrdersEmpty({ tab, filtered, elsewhere = [], onClearFilters, onPickTab }) {
  const [title, text] = filtered
    ? ["Không có đơn phù hợp ở mục này", elsewhere.length ? "Đơn bạn tìm đang nằm ở mục khác:" : "Thử đổi từ khóa hoặc bỏ bớt bộ lọc xem sao."]
    : EMPTY[tab] ?? EMPTY.ALL;
  return (
    <div className="flex flex-col items-center rounded-[24px] bg-white px-6 py-10 text-center shadow-soft">
      <div className="flex items-end">
        <DogFace className="w-20" />
        <CatFace sleepy fur="#dcd0ff" className="-ml-3 w-16" />
      </div>
      <p className="mt-3 font-display text-xl font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-cocoa/80">{text}</p>
      {filtered && elsewhere.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {elsewhere.map((item) => (
            <button key={item.id} type="button" onClick={() => onPickTab(item.id)} className={btn("primary")}>
              Xem ở &ldquo;{item.label}&rdquo; ({item.count})
            </button>
          ))}
        </div>
      )}
      <div className="mt-3">
        {filtered ? (
          <button type="button" onClick={onClearFilters} className={btn("plain")}>Xóa bộ lọc</button>
        ) : (
          <Link href="/sitter" className={btn("soft")}>Về tổng quan</Link>
        )}
      </div>
    </div>
  );
}
