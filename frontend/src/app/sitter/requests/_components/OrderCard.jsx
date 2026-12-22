import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { AT_SITTER_HOME, orderDates, orderPlace, orderUnits, timeLeft, URGENT_MS } from "../../_components/orderShared";
import { ANIMAL_LABELS, btn, PetFace } from "../../_components/overview/shared";
import StatusBadge from "../../_components/StatusBadge";

function Info({ icon, label, children }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-cream text-grape">
        <Icon name={icon} className="size-4" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-bold text-cocoa/75">{label}</dt>
        <dd className="text-sm font-bold break-words">{children}</dd>
      </div>
    </div>
  );
}

// Viên nhắc thời hạn (phản hồi / thanh toán), đổi màu khi gần hết hạn
function Deadline({ iso, now, suffix }) {
  const left = new Date(iso).getTime() - now;
  const tone = left <= 0 ? "bg-[#ece6e1] text-cocoa" : left < URGENT_MS ? "bg-[#fde4e1] text-alert" : "bg-lilac/60 text-grape";
  return (
    <p className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold ${tone}`}>
      <Icon name="clock" className="size-4" />
      {left <= 0 ? "Đã quá hạn" : `${timeLeft(iso, now)} ${suffix}`}
    </p>
  );
}

function Stars({ rating }) {
  return (
    <span className="flex" role="img" aria-label={`${rating} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="star" filled={n <= rating} className={`size-4 ${n <= rating ? "text-[#f5a300]" : "text-cocoa/25"}`} />
      ))}
    </span>
  );
}

// Mở đúng cuộc trò chuyện của đơn này ở trang Tin nhắn
function Contact({ orderId }) {
  return (
    <Link href={`/sitter/messages?booking=${orderId}`} className={btn("soft")}>
      <Icon name="chat" className="size-4" />
      Nhắn khách
    </Link>
  );
}

// Phần cuối thẻ: trạng thái bên trái, thao tác hợp với trạng thái bên phải
function Footer({ order, status, now, on }) {
  const detail = (
    <button type="button" onClick={on.detail} className={btn("plain")}>
      <Icon name="eye" className="size-4" />
      Xem chi tiết
    </button>
  );

  let info;
  let actions;
  switch (status) {
    case "PENDING_SITTER":
      info = <Deadline iso={order.deadline} now={now} suffix="để phản hồi" />;
      actions = (
        <>
          {detail}
          <button type="button" onClick={on.reject} className={btn("outline")}>
            <Icon name="close" className="size-4" />
            Từ chối
          </button>
          <button type="button" onClick={on.accept} className={btn("primary")}>
            <Icon name="check" className="size-4" />
            Chấp nhận
          </button>
        </>
      );
      break;
    case "AWAITING_PAYMENT":
      info = order.deadline ? <Deadline iso={order.deadline} now={now} suffix="để khách thanh toán" /> : <p className="text-sm font-bold">Chờ khách thanh toán</p>;
      actions = (
        <>
          {detail}
          <Contact orderId={order.id} />
        </>
      );
      break;
    case "CONFIRMED":
      info = (
        <p className="flex items-center gap-1.5 text-sm font-bold text-[#2f5d27]">
          <Icon name="check" className="size-4" />
          Khách đã thanh toán
        </p>
      );
      actions = (
        <>
          {detail}
          <Contact orderId={order.id} />
          <button type="button" onClick={on.checkin} className={btn("primary")}>
            <Icon name="pin" className="size-4" />
            Check-in
          </button>
        </>
      );
      break;
    case "IN_PROGRESS":
      info = (
        <p className="flex items-center gap-1.5 text-sm font-bold text-[#2f5d27]">
          <Icon name="heart" className="size-4" />
          Bé đang được bạn chăm sóc
        </p>
      );
      actions = (
        <>
          <Contact orderId={order.id} />
          <Link href="/sitter/journal" className={btn("plain")}>
            <Icon name="camera" className="size-4" />
            Viết nhật ký
          </Link>
          <button type="button" onClick={on.complete} className={btn("primary")}>
            <Icon name="check" className="size-4" />
            Hoàn thành
          </button>
        </>
      );
      break;
    case "COMPLETED":
      info = order.rating ? (
        <p className="flex items-center gap-1.5 text-sm font-bold">
          Khách chấm <Stars rating={order.rating} />
        </p>
      ) : (
        <p className="text-sm font-bold text-cocoa/80">Khách chưa đánh giá</p>
      );
      actions = detail;
      break;
    default:
      info = <p className="text-sm text-cocoa/85">{order.reason ? <><b>Lý do:</b> {order.reason}</> : status === "EXPIRED" ? "Đơn đã quá hạn phản hồi." : "Đơn đã hủy."}</p>;
      actions = detail;
  }

  return (
    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="min-w-0">{info}</div>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end [&>*:last-child:nth-child(odd)]:col-span-2">{actions}</div>
    </div>
  );
}

// Thẻ một đơn: đầu thẻ (ảnh bé, tên dịch vụ, trạng thái, mã, giá) → thông tin → lời dặn → thời hạn + thao tác
export default function OrderCard({ order, status, now, on }) {
  const urgent = status === "PENDING_SITTER" && new Date(order.deadline).getTime() - now < URGENT_MS;
  return (
    <article aria-labelledby={`order-${order.id}`} className={`rounded-[24px] bg-white p-4 shadow-soft sm:p-6 ${urgent ? "ring-2 ring-alert/30" : ""}`}>
      <header className="flex items-start gap-3 sm:gap-4">
        <PetFace animal={order.pet.animal} photo={order.pet.photo} name={order.pet.name} className="size-16 sm:size-[72px]" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <StatusBadge status={status} />
            <span className="text-xs font-bold text-cocoa/75">Mã {order.id}</span>
          </div>
          <h3 id={`order-${order.id}`} className="mt-1 text-lg leading-snug font-extrabold sm:text-xl">
            {SERVICE_LABELS[order.service]} · Bé {order.pet.name}
          </h3>
          {/* Điện thoại: giá nằm dưới tên */}
          <p className="mt-0.5 font-display text-lg font-extrabold text-grape sm:hidden">{formatVnd(order.total)}</p>
        </div>
        <div className="hidden shrink-0 text-right sm:block">
          <p className="font-display text-2xl leading-none font-extrabold text-grape">{formatVnd(order.total)}</p>
          <p className="mt-1 text-xs font-bold text-cocoa/75">Tổng giá trị đơn</p>
        </div>
      </header>

      <dl className="mt-4 grid grid-cols-2 gap-x-2 gap-y-3 rounded-[20px] bg-cream/60 p-3 sm:gap-3 sm:p-4 lg:grid-cols-3">
        <Info icon="user" label="Khách hàng">{order.customer}</Info>
        <Info icon="calendar" label="Thời gian">{orderDates(order)}</Info>
        <Info icon="clock" label="Thời lượng">{orderUnits(order)}</Info>
        <Info icon="pin" label="Địa điểm">{orderPlace(order)}</Info>
        <Info icon="paw" label="Thú cưng">{ANIMAL_LABELS[order.pet.animal] ?? "Thú cưng"}</Info>
        <Info icon="tag" label="Dịch vụ">
          {formatVnd(Math.round(order.total / order.units))}/{order.service === "BOARDING" ? "đêm" : "lượt"}
          <span className="font-normal text-cocoa/75"> · {AT_SITTER_HOME.includes(order.service) ? "bé tới nhà bạn" : "bạn tới nhà khách"}</span>
        </Info>
      </dl>

      {order.note && (
        <p className="mt-3 flex gap-2 rounded-2xl border border-cocoa/15 bg-[#fff4ea] px-4 py-2.5 text-sm">
          <Icon name="chat" className="mt-0.5 size-4 shrink-0 text-grape" />
          <span>
            <b>Khách dặn:</b> {order.note}
          </span>
        </p>
      )}

      <Footer order={order} status={status} now={now} on={on} />
    </article>
  );
}
