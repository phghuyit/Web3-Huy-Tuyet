"use client";

import { SERVICE } from "./labels";

// Màu đã kiểm tra cho người mù màu; luôn đi kèm chú thích và số liệu bằng chữ
const COLORS = ["#3f6fd8", "#e8861a", "#1b9a77", "#9457c9"];
const DAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const Dot = ({ i }) => <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px]" style={{ background: COLORS[i] }} />;

// days: [{ date: Date, counts: { BOARDING, WALKING, GROOMING, DROP_IN } }]
export function ServiceChart({ days }) {
  const keys = Object.keys(SERVICE);
  const totals = days.map((day) => keys.reduce((n, key) => n + day.counts[key], 0));
  const max = Math.max(...totals, 1);
  return (
    <div>
      <ul className="flex">
        {days.map((day, i) => {
          const label = `${DAYS[day.date.getDay()]} ${day.date.getDate()}/${day.date.getMonth() + 1}`;
          const parts = keys.filter((key) => day.counts[key]).map((key) => `${SERVICE[key]}: ${day.counts[key]}`);
          return (
            <li key={label} title={parts.join("\n")} className="flex flex-1 flex-col items-center">
              <div aria-hidden="true" className="flex h-52 w-full flex-col items-center justify-end border-b border-admin-line2">
                <span className="mb-1 text-[13px] font-semibold">{totals[i]}</span>
                {keys.map((key, k) => ({ key, k })).reverse().filter(({ key }) => day.counts[key]).map(({ key, k }) => (
                  <span key={key} className="mt-0.5 w-6 first-of-type:rounded-t sm:w-8" style={{ height: `${(day.counts[key] / max) * 170}px`, background: COLORS[k] }} />
                ))}
              </div>
              <span className="pt-2 text-xs text-admin-mute">{label}</span>
              <span className="sr-only">{totals[i]} lượt. {parts.join(", ")}</span>
            </li>
          );
        })}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px]">
        {keys.map((key, i) => (
          <li key={key} className="flex items-center gap-1.5">
            <Dot i={i} />
            {SERVICE[key]} <strong className="font-semibold">{days.reduce((n, day) => n + day.counts[key], 0)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

// items: [{ label, value }], tối đa 4 phần
export function Donut({ items, caption }) {
  const total = items.reduce((n, item) => n + item.value, 0);
  const R = 60;
  const C = 2 * Math.PI * R;
  const parts = items.map((item, i) => {
    const length = (item.value / total) * C;
    const offset = (items.slice(0, i).reduce((n, x) => n + x.value, 0) / total) * C;
    return { label: item.label, length, offset, gap: item.value === total ? 0 : 3 };
  });
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="relative size-44 shrink-0">
        <svg viewBox="0 0 160 160" aria-hidden="true" className="size-full">
          {parts.map((part, i) => part.length > 0 && (
            <circle key={part.label} cx="80" cy="80" r={R} fill="none" stroke={COLORS[i]} strokeWidth="20" strokeDasharray={`${Math.max(part.length - part.gap, 1)} ${C}`} strokeDashoffset={-part.offset} transform="rotate(-90 80 80)" />
          ))}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center">
          <strong className="text-3xl leading-tight font-bold">{total}</strong>
          <span className="text-[13px] text-admin-mute">{caption}</span>
        </p>
      </div>
      <ul className="min-w-44 flex-1">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2 py-1.5">
            <Dot i={i} />
            <span className="flex-1">{item.label}</span>
            <strong className="font-semibold">{item.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
