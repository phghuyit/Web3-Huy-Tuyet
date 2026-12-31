"use client";

import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS, SERVICE_UNITS } from "@/lib/mock/sitters";
import { SERVICE_TONE } from "../../_components/overview/shared";
import { FormField, Toggle } from "../../_components/ui";

export const SERVICE_ICONS = { BOARDING: "home", WALKING: "paw", DROP_IN: "bowl", GROOMING: "heart" };

const digitsOnly = (text, max) => {
  const digits = text.replace(/\D/g, "").slice(0, max);
  return digits ? Number(digits) : "";
};

// Một dòng giá: dịch vụ + loài. Loài không nhận thì thu gọn còn tên và công tắc.
function PriceRow({ serviceType, rate, feeRate, errors, disabled, onChange }) {
  const open = !disabled && rate.isActive;
  const label = SERVICE_LABELS[serviceType].toLowerCase();

  return (
    <li className={`rounded-[20px] px-4 py-1 transition ${open ? "bg-cream/70 pb-4" : "bg-[#f5f1ee]"}`}>
      <Toggle
        checked={open}
        disabled={disabled}
        onChange={(value) => onChange({ isActive: value })}
        label={<>{rate.animalName}<span className="sr-only">: nhận cho {label}</span>{!open && <span className="ml-2 text-xs text-cocoa/70">Không nhận</span>}</>}
      />
      {open && (
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField
            label={`Giá mỗi ${SERVICE_UNITS[serviceType]} (đồng)`}
            inputMode="numeric"
            autoComplete="off"
            placeholder="Ví dụ: 150.000"
            value={rate.basePrice === "" ? "" : Number(rate.basePrice).toLocaleString("vi-VN")}
            onChange={(event) => onChange({ basePrice: digitsOnly(event.target.value, 9) })}
            error={errors.basePrice}
            hint={rate.basePrice ? `Bạn nhận khoảng ${formatVnd(Math.round(rate.basePrice * (1 - feeRate)))} sau phí ${Math.round(feeRate * 100)}%` : ""}
          />
          {serviceType !== "BOARDING" && (
            <FormField
              label="Thời lượng mỗi lượt (phút)"
              inputMode="numeric"
              autoComplete="off"
              value={rate.durationMinutes ?? ""}
              onChange={(event) => onChange({ durationMinutes: digitsOnly(event.target.value, 3) })}
              error={errors.durationMinutes}
            />
          )}
          <FormField
            label="Cân nặng tối đa (kg)"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Bỏ trống nếu không giới hạn"
            value={rate.maxPetWeightKg}
            onChange={(event) => onChange({ maxPetWeightKg: digitsOnly(event.target.value, 3) })}
            error={errors.maxPetWeightKg}
          />
          <FormField
            as="textarea"
            className="sm:col-span-2"
            label="Mô tả cho khách"
            maxLength={200}
            placeholder="Trong giá đã gồm những gì?"
            value={rate.description}
            onChange={(event) => onChange({ description: event.target.value })}
          />
        </div>
      )}
    </li>
  );
}

// Thẻ một dịch vụ: bật / tạm ngưng và các dòng giá theo loài
export default function ServicePriceCard({ service, feeRate, errors, onChange }) {
  const { serviceType, isActive, rates } = service;
  const label = SERVICE_LABELS[serviceType];
  const updateRate = (key, changes) => onChange({ rates: rates.map((rate) => (rate.key === key ? { ...rate, ...changes } : rate)) });

  // Bật lại dịch vụ thì bật luôn các loài đã có giá từ trước
  const toggle = (value) =>
    onChange({ isActive: value, rates: value && !rates.some((rate) => rate.isActive) ? rates.map((rate) => ({ ...rate, isActive: Boolean(rate.id) })) : rates });

  return (
    <section aria-labelledby={`svc-${serviceType}`} className="rounded-[24px] bg-white p-5 shadow-soft sm:p-6">
      <header className="flex items-start gap-3">
        <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${SERVICE_TONE[serviceType]}`}>
          <Icon name={SERVICE_ICONS[serviceType]} className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`svc-${serviceType}`} className="font-display text-xl leading-tight font-bold">{label}</h2>
          <p className={`text-sm font-extrabold ${isActive ? "text-[#2f5d27]" : "text-cocoa/70"}`}>
            {isActive ? "Đang bật: chọn loài bạn nhận và đặt giá" : "Đang tắt: khách không đặt được dịch vụ này"}
          </p>
        </div>
        <div className="-my-3">
          <Toggle checked={isActive} onChange={toggle} label={<span className="sr-only">Nhận {label.toLowerCase()}</span>} />
        </div>
      </header>

      {errors[serviceType] && <p role="alert" className="mt-3 rounded-2xl bg-[#fde4e1] px-4 py-2 text-sm font-bold text-alert">{errors[serviceType]}</p>}

      {isActive && (
        <ul className="mt-4 space-y-3">
          {rates.map((rate) => (
            <PriceRow key={rate.key} serviceType={serviceType} rate={rate} feeRate={feeRate} errors={errors[rate.key] ?? {}} disabled={!isActive} onChange={(changes) => updateRate(rate.key, changes)} />
          ))}
        </ul>
      )}
    </section>
  );
}
