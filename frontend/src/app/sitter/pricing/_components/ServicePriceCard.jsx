"use client";

import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { PRICING_ANIMALS, WEIGHT_LIMITS } from "@/lib/mock/sitterPricing";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { PetFace, SERVICE_TONE } from "../../_components/overview/shared";
import { Toggle } from "../../_components/ui";
import MarketRange from "./MarketRange";

export const SERVICE_ICONS = { BOARDING: "home", WALKING: "paw", DROP_IN: "bowl", GROOMING: "heart" };

// Một dòng giá: dịch vụ + loài
function PriceRow({ service, rate, range, area, feeRate, error, disabled, onChange }) {
  const animal = PRICING_ANIMALS[rate.animal];
  const off = disabled || !rate.isActive;
  const net = Math.round((rate.basePrice || 0) * (1 - feeRate));
  const inputId = `price-${rate.id}`;

  return (
    <li className={`rounded-[20px] p-4 transition ${off ? "bg-[#f5f1ee]" : "bg-cream/70"}`}>
      <div className="flex items-center gap-3">
        <PetFace animal={rate.animal} className="size-10" />
        <p className="min-w-0 flex-1 font-extrabold">
          {animal}
          {!rate.isActive && <span className="ml-2 text-xs font-bold text-cocoa/70">Không nhận</span>}
        </p>
        <div className="-my-3">
          <Toggle checked={rate.isActive} disabled={disabled} onChange={(value) => onChange({ isActive: value })} label={<span className="sr-only">Nhận {animal.toLowerCase()} cho {SERVICE_LABELS[service.serviceType].toLowerCase()}</span>} />
        </div>
      </div>

      <div className={`mt-3 grid gap-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-start ${off ? "opacity-60" : ""}`}>
        <div>
          <label htmlFor={inputId} className="mb-1 block pl-1 text-xs font-bold">Giá mỗi {service.unit}</label>
          <div className={`flex h-11 items-center rounded-2xl border bg-white pr-3 transition focus-within:border-grape focus-within:ring-2 focus-within:ring-grape/25 ${error ? "border-alert" : "border-cocoa/20"}`}>
            <input
              id={inputId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              disabled={off}
              value={rate.basePrice === "" ? "" : Number(rate.basePrice).toLocaleString("vi-VN")}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "").slice(0, 9);
                onChange({ basePrice: digits ? Number(digits) : "" });
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={`${inputId}-note`}
              className="h-full min-w-0 flex-1 rounded-2xl bg-transparent px-3 text-base font-extrabold tabular-nums outline-none disabled:cursor-not-allowed"
            />
            <span className="text-sm font-bold text-cocoa/70">đ</span>
          </div>
          <p id={`${inputId}-note`} className={`mt-1 pl-1 text-xs ${error ? "font-bold text-alert" : "text-cocoa/80"}`}>
            {error || (
              <>
                Bạn nhận ≈ <b className="text-[#2f5d27]">{formatVnd(net)}</b> sau phí {Math.round(feeRate * 100)}%
              </>
            )}
          </p>
        </div>

        <div className="space-y-3 sm:pt-5">
          <MarketRange price={Number(rate.basePrice) || 0} range={range} area={area} />
          {rate.animal === "dog" && service.serviceType !== "DROP_IN" && (
            <label className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              Cân nặng tối đa nhận
              <select
                value={rate.maxPetWeightKg ?? ""}
                disabled={off}
                onChange={(event) => onChange({ maxPetWeightKg: event.target.value === "" ? null : Number(event.target.value) })}
                className="h-9 cursor-pointer rounded-full bg-white px-3 text-xs font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-grape disabled:cursor-not-allowed"
              >
                {WEIGHT_LIMITS.map((item) => (
                  <option key={item.label} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
    </li>
  );
}

// Thẻ một dịch vụ: bật / tạm ngưng, mô tả, các dòng giá theo loài
export default function ServicePriceCard({ service, market, feeRate, errors, onChange }) {
  const label = SERVICE_LABELS[service.serviceType];
  const updateRate = (id, changes) => onChange({ rates: service.rates.map((rate) => (rate.id === id ? { ...rate, ...changes } : rate)) });

  return (
    <section aria-labelledby={`svc-${service.serviceType}`} className={`rounded-[24px] bg-white p-5 shadow-soft transition sm:p-6 ${service.isActive ? "" : "bg-white/70"}`}>
      <header className="flex items-start gap-3">
        <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${SERVICE_TONE[service.serviceType]}`}>
          <Icon name={SERVICE_ICONS[service.serviceType]} className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`svc-${service.serviceType}`} className="font-display text-xl leading-tight font-bold">{label}</h2>
          <p className={`text-sm font-extrabold ${service.isActive ? "text-[#2f5d27]" : "text-cocoa/70"}`}>
            {service.isActive ? "● Đang nhận đơn" : "○ Tạm ngưng: khách không đặt được dịch vụ này"}
          </p>
        </div>
        <div className="-my-3">
          <Toggle checked={service.isActive} onChange={(value) => onChange({ isActive: value })} label={<span className="sr-only">Nhận {label.toLowerCase()}</span>} />
        </div>
      </header>

      <label className="mt-4 block">
        <span className="mb-1 block pl-1 text-xs font-bold">Mô tả cho khách</span>
        <textarea
          rows={2}
          maxLength={200}
          value={service.description}
          onChange={(event) => onChange({ description: event.target.value })}
          className="w-full resize-none rounded-2xl border border-cocoa/20 bg-white px-4 py-2.5 text-sm outline-none transition focus-visible:border-grape focus-visible:ring-2 focus-visible:ring-grape/25"
        />
      </label>

      {errors[service.serviceType] && <p role="alert" className="mt-3 rounded-2xl bg-[#fde4e1] px-4 py-2 text-sm font-bold text-alert">{errors[service.serviceType]}</p>}

      <ul className="mt-4 space-y-3">
        {service.rates.map((rate) => (
          <PriceRow
            key={rate.id}
            service={service}
            rate={rate}
            range={market.ranges[`${service.serviceType}-${rate.animal}`]}
            area={market.area}
            feeRate={feeRate}
            error={errors[rate.id]}
            disabled={!service.isActive}
            onChange={(changes) => updateRate(rate.id, changes)}
          />
        ))}
      </ul>
    </section>
  );
}
