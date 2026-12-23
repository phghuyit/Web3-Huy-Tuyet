import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";

function Card({ icon, tone, label, value, detail }) {
  return (
    <li className="rounded-[24px] bg-white p-4 shadow-soft sm:p-5">
      <span className={`grid size-10 place-items-center rounded-2xl sm:size-12 ${tone}`}>
        <Icon name={icon} className="size-5 sm:size-6" />
      </span>
      <p className="mt-3 font-display text-xl leading-tight font-extrabold break-words tabular-nums sm:text-2xl">{formatVnd(value)}</p>
      <p className="mt-1 text-sm leading-snug font-bold sm:text-base">{label}</p>
      <p className="mt-1 text-xs text-cocoa/80 sm:text-sm">{detail}</p>
    </li>
  );
}

// 4 thẻ tổng quan tài chính
export default function EarningsCards({ summary }) {
  return (
    <ul aria-label="Tổng quan thu nhập" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <Card icon="wallet" tone="bg-lilac" label="Tổng thu nhập" value={summary.total} detail="Thực nhận trong 12 tháng qua" />
      <Card
        icon="trend"
        tone="bg-mint"
        label="Thu nhập tháng này"
        value={summary.month}
        detail={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${summary.monthChange >= 0 ? "bg-mint text-[#2f5d27]" : "bg-[#fde4e1] text-alert"}`}>
              {summary.monthChange >= 0 ? "▲" : "▼"} {Math.abs(summary.monthChange)}%
            </span>
            so với tháng trước
          </span>
        }
      />
      <Card icon="clock" tone="bg-peach" label="Đang chờ thanh toán" value={summary.pending} detail="Đơn đã xong, tiền chưa về tài khoản" />
      <Card icon="check" tone="bg-pink" label="Đã nhận" value={summary.received} detail="Đã chuyển về tài khoản ngân hàng" />
    </ul>
  );
}
