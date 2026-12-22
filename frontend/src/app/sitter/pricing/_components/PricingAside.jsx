import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { PRICING_ANIMALS } from "@/lib/mock/sitterPricing";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { SERVICE_TONE } from "../../_components/overview/shared";
import { SectionTitle, SURFACE } from "../../_components/ui";
import { SERVICE_ICONS } from "./ServicePriceCard";

// Xem trước: khách thấy bảng giá của bạn thế nào trên hồ sơ (chỉ dịch vụ + loài đang nhận)
export function CustomerPreview({ services }) {
  const visible = services
    .filter((service) => service.isActive)
    .map((service) => ({ ...service, rates: service.rates.filter((rate) => rate.isActive && rate.basePrice > 0) }))
    .filter((service) => service.rates.length);

  return (
    <section aria-labelledby="preview-title" className={SURFACE}>
      <SectionTitle id="preview-title" icon="eye" tone="bg-mint" title="Khách sẽ thấy" subtitle="Cập nhật ngay khi bạn sửa" />
      {visible.length === 0 ? (
        <p className="rounded-2xl bg-[#fde4e1] px-4 py-3 text-sm font-bold text-alert">Chưa có dịch vụ nào đang mở, khách sẽ không đặt được bạn.</p>
      ) : (
        <ul className="space-y-2">
          {visible.map((service) => {
            const from = Math.min(...service.rates.map((rate) => rate.basePrice));
            return (
              <li key={service.serviceType} className="flex items-center gap-3 rounded-2xl bg-cream/70 p-3">
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${SERVICE_TONE[service.serviceType]}`}>
                  <Icon name={SERVICE_ICONS[service.serviceType]} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold">{SERVICE_LABELS[service.serviceType]}</p>
                  <p className="text-xs text-cocoa/80">{service.rates.map((rate) => PRICING_ANIMALS[rate.animal]).join(" · ")}</p>
                </div>
                <p className="shrink-0 text-right leading-tight">
                  <span className="block text-[11px] text-cocoa/75">từ</span>
                  <span className="font-extrabold text-grape tabular-nums">{formatVnd(from)}</span>
                  <span className="block text-[11px] text-cocoa/75">/{service.unit}</span>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const TIPS = [
  "Giá nằm trong khoảng phổ biến giúp bạn dễ nhận đơn đầu tiên hơn.",
  "Ghi rõ trong mô tả những gì đã gồm trong giá (thức ăn, ảnh cập nhật, đón bé…).",
  "Tạm ngưng dịch vụ thay vì để giá thật cao khi bạn chưa muốn nhận.",
];

export function PricingTips({ feeRate }) {
  return (
    <section aria-labelledby="tips-title" className="rounded-[24px] bg-lilac/60 p-5 sm:p-6">
      <h2 id="tips-title" className="flex items-center gap-2 font-display text-lg font-bold">
        <Icon name="zap" className="size-5 text-grape" />
        Mẹo đặt giá
      </h2>
      <ul className="mt-3 space-y-2 text-sm">
        {TIPS.map((tip) => (
          <li key={tip} className="flex gap-2">
            <Icon name="check" className="mt-0.5 size-4 shrink-0 text-grape" />
            {tip}
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-2xl bg-white/70 px-4 py-3 text-xs text-cocoa/85">
        PawMew thu phí nền tảng {Math.round(feeRate * 100)}% trên mỗi đơn hoàn thành. Bạn nhận {100 - Math.round(feeRate * 100)}% giá đơn.
      </p>
    </section>
  );
}
