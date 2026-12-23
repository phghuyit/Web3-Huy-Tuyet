import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";

// Rút gọn tiền cho thẻ: 4.860.000đ -> 4,86 tr
const shortVnd = (value) => (value >= 1000000 ? `${(value / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} tr` : formatVnd(value));

function StatCard({ icon, tone, label, value, unit, detail, trend, href }) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className={`grid size-10 shrink-0 place-items-center rounded-2xl sm:size-12 ${tone}`}>
          <Icon name={icon} className="size-5 sm:size-6" />
        </span>
        {href && <Icon name="arrow" className="size-5 text-cocoa/50 transition-transform group-hover:translate-x-0.5" />}
      </div>
      <p className="mt-3 font-display text-2xl leading-none font-extrabold sm:mt-4 sm:text-3xl">
        {value}
        {unit && <span className="ml-1 text-sm font-bold text-cocoa/80 sm:text-base">{unit}</span>}
      </p>
      <p className="mt-1.5 text-sm leading-snug font-bold sm:text-base">{label}</p>
      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-cocoa/80 sm:text-sm">
        {trend !== undefined && (
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-extrabold ${trend >= 0 ? "bg-mint text-[#2f5d27]" : "bg-[#fde4e1] text-alert"}`}>
            {trend >= 0 ? "▲" : "▼"} {Math.abs(trend)}%
          </span>
        )}
        {detail}
      </p>
    </>
  );
  const cls = "group block h-full rounded-[24px] bg-white p-4 shadow-soft sm:p-5";
  return href ? (
    <Link href={href} className={`${cls} transition-transform duration-300 hover:-translate-y-1`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

// 4 thẻ thống kê. nextSession: ca sắp tới gần nhất hôm nay (nếu có)
export default function StatCards({ stats, nextSession }) {
  return (
    <ul aria-label="Chỉ số tổng quan" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <li>
        <StatCard
          icon="calendar"
          tone="bg-lilac"
          label="Lịch chăm sóc sắp tới"
          value={stats.upcomingThisWeek}
          unit="ca"
          detail={nextSession ? `Gần nhất: ${nextSession.start} · bé ${nextSession.pet.name}` : "Trong 7 ngày tới"}
          href="/sitter/schedule"
        />
      </li>
      <li>
        <StatCard icon="paw" tone="bg-peach" label="Thú cưng đã chăm sóc" value={stats.petsCared} unit="bé" detail={`+${stats.petsCaredThisMonth} bé tháng này`} href="/sitter/requests?tab=COMPLETED" />
      </li>
      <li>
        <StatCard
          icon="star"
          tone="bg-pink"
          label="Đánh giá trung bình"
          value={stats.rating.toLocaleString("vi-VN")}
          unit="/ 5"
          detail={`Từ ${stats.reviewCount} lượt đánh giá`}
          href="/sitter/reviews"
        />
      </li>
      <li>
        <StatCard icon="wallet" tone="bg-mint" label="Thu nhập tháng này" value={shortVnd(stats.monthEarnings)} detail="so với tháng trước" trend={stats.earningsChange} href="/sitter/earnings" />
      </li>
    </ul>
  );
}
