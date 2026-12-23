"use client";

import { useMemo, useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { FilterPills, SectionTitle, SURFACE } from "../../_components/ui";

const RANGES = [
  { id: "7D", label: "7 ngày", days: 7 },
  { id: "30D", label: "30 ngày", days: 30 },
  { id: "6M", label: "6 tháng", months: 6 },
  { id: "12M", label: "12 tháng", months: 12 },
];

// 4.860.000 -> "4,86 tr"; 480.000 -> "480k"
const short = (value) =>
  value >= 1000000 ? `${(value / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tr` : value >= 1000 ? `${Math.round(value / 1000)}k` : `${value}`;

// Gom dữ liệu theo ngày thành các cột của khoảng đang chọn
function buildBars(daily, range) {
  if (range.days) {
    return daily.slice(-range.days).map(({ date, amount }) => {
      const [, m, d] = date.split("-");
      return { key: date, label: `${d}/${m}`, tip: `Ngày ${d}/${m}`, amount };
    });
  }
  const months = new Map();
  daily.forEach(({ date, amount }) => {
    const key = date.slice(0, 7);
    months.set(key, (months.get(key) ?? 0) + amount);
  });
  return [...months.entries()].slice(-range.months).map(([key, amount]) => {
    const [y, m] = key.split("-");
    return { key, label: `T${Number(m)}`, tip: `Tháng ${Number(m)}/${y}`, amount };
  });
}

// Bước trục dọc tròn (1, 2, 2,5, 5 × 10^n) sao cho 3 bước phủ được giá trị lớn nhất
function niceStep(value) {
  if (value <= 0) return 100000;
  const raw = value / 3;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((n) => n * magnitude).find((step) => step >= raw);
}

// Biểu đồ cột thu nhập: một chuỗi số liệu (một màu), rê chuột / phím ← → để xem từng cột, có chế độ xem bảng
export default function EarningsChart({ daily }) {
  const [rangeId, setRangeId] = useState("30D");
  const [active, setActive] = useState(null);
  const [asTable, setAsTable] = useState(false);
  const range = RANGES.find((item) => item.id === rangeId);
  const bars = useMemo(() => buildBars(daily, range), [daily, range]);
  const step = niceStep(Math.max(...bars.map((bar) => bar.amount)));
  const max = step * 3;
  const total = bars.reduce((sum, bar) => sum + bar.amount, 0);
  const ticks = [max, step * 2, step, 0];
  const labelEvery = bars.length > 14 ? 5 : 1;
  const current = active !== null ? bars[active] : null;

  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((index) => Math.min(bars.length - 1, Math.max(0, (index ?? (step > 0 ? -1 : bars.length)) + step)));
  };

  return (
    <section aria-labelledby="chart-title" className={SURFACE}>
      <SectionTitle
        id="chart-title"
        icon="trend"
        tone="bg-mint"
        title="Biểu đồ thu nhập"
        subtitle={`Tổng ${range.label} qua: ${formatVnd(total)}`}
        action={
          <button type="button" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold text-grape transition hover:bg-lilac/50">
            <Icon name={asTable ? "trend" : "menu"} className="size-4" />
            {asTable ? "Xem biểu đồ" : "Xem dạng bảng"}
          </button>
        }
      />
      <FilterPills
        name="chart-range"
        label="Khoảng thời gian"
        value={rangeId}
        onChange={(id) => {
          setRangeId(id);
          setActive(null);
        }}
        options={RANGES}
      />

      {asTable ? (
        <div className="mt-4 max-h-80 overflow-y-auto rounded-2xl bg-cream/60">
          <table className="w-full text-sm">
            <caption className="sr-only">Thu nhập {range.label} qua</caption>
            <thead className="sticky top-0 bg-cream">
              <tr>
                <th scope="col" className="px-4 py-2 text-left font-extrabold">Thời gian</th>
                <th scope="col" className="px-4 py-2 text-right font-extrabold">Thu nhập</th>
              </tr>
            </thead>
            <tbody>
              {bars.map((bar) => (
                <tr key={bar.key} className="border-t border-cocoa/10">
                  <td className="px-4 py-2">{bar.tip}</td>
                  <td className="px-4 py-2 text-right font-bold tabular-nums">{formatVnd(bar.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 flex gap-2">
          {/* Trục dọc */}
          <div className="flex h-56 w-12 shrink-0 flex-col justify-between pb-6 text-right text-[11px] font-bold text-cocoa/70" aria-hidden="true">
            {ticks.map((tick) => (
              <span key={tick} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">{short(tick)}</span>
            ))}
          </div>
          <div
            role="group"
            tabIndex={0}
            aria-label={`Biểu đồ cột thu nhập ${range.label} qua. Dùng phím mũi tên trái phải để xem từng cột.`}
            onKeyDown={onKeyDown}
            onMouseLeave={() => setActive(null)}
            onBlur={() => setActive(null)}
            className="relative min-w-0 flex-1 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-grape"
          >
            {/* Lưới ngang mờ */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex h-50 flex-col justify-between" aria-hidden="true">
              {ticks.map((tick) => (
                <span key={tick} className={`block border-t ${tick === 0 ? "border-cocoa/25" : "border-dashed border-cocoa/10"}`} />
              ))}
            </div>
            <div className="relative flex h-56 items-end gap-[2px] sm:gap-1">
              {bars.map((bar, index) => {
                const height = (bar.amount / max) * 100;
                const on = index === active;
                return (
                  <div key={bar.key} onMouseEnter={() => setActive(index)} className="relative flex h-full min-w-0 flex-1 cursor-default flex-col justify-end">
                    {/* Vùng rê chuột cao cả cột cho dễ trúng */}
                    <div className="flex h-50 items-end justify-center">
                      <span
                        className={`block w-full max-w-10 rounded-t-[4px] transition-colors ${on ? "bg-[#4b3790]" : active !== null ? "bg-grape/45" : "bg-grape"}`}
                        style={{ height: `${bar.amount ? Math.max(height, 1.5) : 0}%` }}
                      />
                    </div>
                    <span className={`mt-1.5 h-4.5 text-center text-[11px] leading-none font-bold whitespace-nowrap ${on ? "text-grape" : "text-cocoa/70"}`}>
                      {index % labelEvery === 0 || index === bars.length - 1 || on ? bar.label : ""}
                    </span>
                  </div>
                );
              })}
            </div>
            {current && (
              <div
                role="status"
                className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-2xl bg-cocoa px-3 py-2 text-xs whitespace-nowrap text-white shadow-soft"
                style={{ left: `${Math.min(88, Math.max(12, ((active + 0.5) / bars.length) * 100))}%` }}
              >
                <p className="font-bold text-white/80">{current.tip}</p>
                <p className="text-sm font-extrabold tabular-nums">{formatVnd(current.amount)}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

