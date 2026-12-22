import Icon from "@/components/ui/Icon";

function Stat({ icon, tone, value, label, alert }) {
  return (
    <li className="flex items-center gap-3 rounded-[20px] bg-white/85 px-4 py-3">
      <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${tone}`}>
        <Icon name={icon} className="size-5" />
      </span>
      <div className="min-w-0">
        <p className={`font-display text-2xl leading-none font-extrabold ${alert ? "text-alert" : ""}`}>{value}</p>
        <p className="mt-1 text-sm leading-snug font-bold text-cocoa/80">{label}</p>
      </div>
    </li>
  );
}

// Banner đầu trang: tiêu đề + 3 chỉ số nhanh
export default function OrdersHeader({ pending, expiringSoon, responseRate }) {
  return (
    <section aria-labelledby="orders-title" className="relative overflow-hidden rounded-[24px] bg-lilac px-5 py-6 sm:px-8 sm:py-8">
      <Icon name="paw" className="pointer-events-none absolute -top-4 -right-4 size-32 rotate-12 text-white/40" />
      <div className="relative flex items-start gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-[20px] bg-white text-grape shadow-soft">
          <Icon name="inbox" className="size-7" />
        </span>
        <div className="min-w-0">
          <h1 id="orders-title" className="text-3xl leading-tight font-extrabold sm:text-4xl">Đơn nhận được</h1>
          <p className="mt-1.5 max-w-xl text-cocoa/85">Quản lý các yêu cầu đặt dịch vụ và xác nhận lịch chăm sóc thú cưng của bạn.</p>
        </div>
      </div>
      <ul aria-label="Tóm tắt" className="relative mt-6 grid gap-3 sm:grid-cols-3">
        <Stat icon="inbox" tone="bg-peach" value={pending} label="Đơn đang chờ phản hồi" />
        <Stat icon="clock" tone="bg-[#fde4e1] text-alert" value={expiringSoon} label="Sắp hết hạn (dưới 2 giờ)" alert={expiringSoon > 0} />
        <Stat icon="zap" tone="bg-mint" value={`${responseRate}%`} label="Phản hồi đúng hạn" />
      </ul>
    </section>
  );
}
