import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { Panel } from "./shared";

// Tình trạng hoạt động: % hoàn thiện hồ sơ, chỉ số chính, các mục hồ sơ còn thiếu
export default function PerformanceCard({ stats, checks }) {
  const done = checks.filter((item) => item.done).length;
  const percent = checks.length ? Math.round((done / checks.length) * 100) : 100;
  const left = checks.length - done;

  return (
    <Panel title="Hoạt động" icon="shield" tone="bg-mint" href="/sitter/profile" linkLabel="Hồ sơ" subtitle="Uy tín và hồ sơ">
      <div className="flex items-center gap-4">
        <div
          className="grid size-20 shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(var(--color-grape) ${percent * 3.6}deg, var(--color-lilac) 0deg)` }}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Mức hoàn thiện hồ sơ"
        >
          <span className="grid size-15 place-items-center rounded-full bg-white font-display text-lg font-extrabold">{percent}%</span>
        </div>
        <div>
          <p className="font-extrabold">{left > 0 ? `Còn ${left} mục nữa là hồ sơ hoàn chỉnh` : "Hồ sơ đã hoàn chỉnh!"}</p>
          <p className="mt-0.5 text-sm text-cocoa/80">Hồ sơ đầy đủ giúp khách tin tưởng và đặt bạn nhiều hơn.</p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          ["Đánh giá", `${stats.rating.toLocaleString("vi-VN")} ★`],
          ["Ca thành công", stats.completedOrders],
          ["Tỉ lệ phản hồi", `${stats.responseRate}%`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-cream px-2 py-2.5">
            <dt className="text-xs font-bold text-cocoa/80">{label}</dt>
            <dd className="font-display text-lg font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-4 space-y-2">
        {checks.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold transition-colors ${item.done ? "hover:bg-cream" : "bg-lilac/40 hover:bg-lilac/70"}`}
            >
              {item.done ? (
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#5f9e52] text-white">
                  <Icon name="check" className="size-3.5" />
                </span>
              ) : (
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-xs font-extrabold text-grape">!</span>
              )}
              <span className="flex-1">
                {item.label}
                <span className="sr-only">{item.done ? " (đã hoàn thành)" : " (chưa hoàn thành)"}</span>
              </span>
              <span className={`inline-flex shrink-0 items-center gap-1 text-xs font-extrabold ${item.done ? "text-cocoa/70" : "text-grape"}`}>
                {item.done ? "Xem" : "Cập nhật"}
                <Icon name="arrow" className="size-3.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
