import Link from "next/link";
import Icon from "@/components/ui/Icon";

const ACTIONS = [
  { href: "/sitter/journal", icon: "camera", label: "Viết nhật ký chăm sóc", tone: "bg-pink", wide: true },
  { href: "/sitter/schedule", icon: "calendar", label: "Xem lịch chăm sóc", tone: "bg-lilac" },
  { href: "/sitter/requests", icon: "inbox", label: "Xem đơn nhận được", tone: "bg-peach" },
  { href: "/sitter/messages", icon: "chat", label: "Nhắn tin khách hàng", tone: "bg-pink" },
  { href: "/sitter/profile", icon: "user", label: "Cập nhật hồ sơ", tone: "bg-mint" },
];

// Thao tác nhanh: 4 thẻ nhỏ có icon
export default function QuickActions() {
  return (
    <section aria-labelledby="quick-title" className="rounded-[24px] bg-white p-5 shadow-soft sm:p-6">
      <h2 id="quick-title" className="mb-4 flex items-center gap-3 text-xl font-bold">
        <span className="grid size-11 place-items-center rounded-2xl bg-[#fff1c9]">
          <Icon name="zap" className="size-5" />
        </span>
        Thao tác nhanh
      </h2>
      <ul className="grid grid-cols-2 gap-3">
        {ACTIONS.map((item) => (
          <li key={item.href} className={item.wide ? "col-span-2" : ""}>
            <Link href={item.href} className={"group flex h-full gap-2.5 rounded-[20px] bg-cream p-3.5 transition-colors hover:bg-lilac/50 " + (item.wide ? "flex-row items-center" : "flex-col items-start")}>
              <span className={`grid size-10 place-items-center rounded-xl transition-transform group-hover:scale-110 ${item.tone}`}>
                <Icon name={item.icon} className="size-5" />
              </span>
              <span className="text-sm leading-snug font-extrabold">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
