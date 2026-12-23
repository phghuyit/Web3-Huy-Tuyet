import Icon from "@/components/ui/Icon";

export function Stars({ rating, className = "size-4" }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${rating} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="star" filled={n <= Math.round(rating)} className={`${className} ${n <= Math.round(rating) ? "text-[#f5a300]" : "text-cocoa/25"}`} />
      ))}
    </span>
  );
}

// Tổng quan đánh giá: điểm trung bình, tổng lượt, số 5 sao, phân bố 1–5 sao bằng thanh tiến độ
export default function RatingSummary({ summary }) {
  const { average, total, distribution } = summary;
  return (
    <section aria-labelledby="rating-title" className="grid gap-5 rounded-[24px] bg-white p-5 shadow-soft sm:p-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:items-center">
      <h2 id="rating-title" className="sr-only">Tổng quan đánh giá</h2>
      <div className="flex items-center gap-4 rounded-[20px] bg-peach/60 p-5 md:flex-col md:items-start">
        <p className="font-display text-5xl leading-none font-extrabold">
          {average.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          <span className="text-xl text-cocoa/70">/5</span>
        </p>
        <div>
          <Stars rating={average} className="size-5" />
          <p className="mt-1 text-sm font-bold text-cocoa/80">{total} lượt đánh giá</p>
          <p className="text-sm font-bold text-[#2f5d27]">{distribution[5]} đánh giá 5 sao</p>
        </div>
      </div>
      <ul className="space-y-2.5" aria-label="Phân bố số sao">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star] ?? 0;
          const percent = total ? Math.round((count / total) * 100) : 0;
          return (
            <li key={star} className="flex items-center gap-3 text-sm">
              <span className="flex w-10 shrink-0 items-center gap-1 font-extrabold">
                {star}
                <Icon name="star" filled className="size-4 text-[#f5a300]" />
              </span>
              <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-cream" role="progressbar" aria-label={`${star} sao`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                <span className="block h-full rounded-full bg-grape" style={{ width: `${percent}%` }} />
              </span>
              <span className="w-20 shrink-0 text-right font-bold text-cocoa/80">
                {count} <span className="font-normal">({percent}%)</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
