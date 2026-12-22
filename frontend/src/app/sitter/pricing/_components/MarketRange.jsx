import { formatVnd } from "@/lib/mock/home";

// So giá của bạn với khoảng giá phổ biến trong khu vực: dải tím nhạt = khoảng phổ biến, chấm tím = giá của bạn
export function marketLevel(price, range) {
  if (!range || !price) return null;
  if (price < range[0]) return "LOW";
  if (price > range[1]) return "HIGH";
  return "OK";
}

const LEVEL = {
  LOW: { label: "Thấp hơn khu vực", chip: "bg-peach text-[#8a4a2b]" },
  OK: { label: "Trong khoảng phổ biến", chip: "bg-mint text-[#2f5d27]" },
  HIGH: { label: "Cao hơn khu vực", chip: "bg-peach text-[#8a4a2b]" },
};

export default function MarketRange({ price, range, area }) {
  if (!range) return null;
  const min = range[0] * 0.6;
  const max = range[1] * 1.4;
  const pos = (value) => `${Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))}%`;
  const level = marketLevel(price, range);

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span className="text-cocoa/80">
          Phổ biến ở {area}: <b className="text-cocoa">{formatVnd(range[0])} – {formatVnd(range[1])}</b>
        </span>
        {level && <span className={`rounded-full px-2 py-0.5 font-extrabold ${LEVEL[level].chip}`}>{LEVEL[level].label}</span>}
      </div>
      <div className="relative mt-2 h-2 rounded-full bg-white" aria-hidden="true">
        <span className="absolute inset-y-0 rounded-full bg-lilac" style={{ left: pos(range[0]), right: `calc(100% - ${pos(range[1])})` }} />
        {price > 0 && <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-grape shadow-sm transition-[left]" style={{ left: pos(price) }} />}
      </div>
    </div>
  );
}
