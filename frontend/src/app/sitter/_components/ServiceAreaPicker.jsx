"use client";

import { DivisionError, WardOptions } from "@/components/ui/AddressSelects";
import Icon from "@/components/ui/Icon";
import { placeText } from "@/lib/address";
import { useDivisions } from "@/lib/useDivisions";

// Chọn nhiều phường/xã nhận chăm sóc trong tỉnh/thành của bảo mẫu
export default function ServiceAreaPicker({ province, value, onChange, error, className = "" }) {
  const { wards, wardsReady, failed, retry } = useDivisions(province);
  return (
    <fieldset className={className}>
      <legend className="pl-1 font-bold">Khu vực nhận chăm sóc</legend>
      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {value.map((ward) => (
            <li key={ward} className="flex items-center gap-1 rounded-full bg-lilac py-0.5 pr-1 pl-3.5 text-sm font-bold text-grape">
              {ward}
              <button type="button" aria-label={`Bỏ ${ward}`} onClick={() => onChange(value.filter((item) => item !== ward))} className="grid size-8 cursor-pointer place-items-center rounded-full hover:bg-white/60">
                <Icon name="close" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <select
        aria-label="Thêm phường, xã nhận chăm sóc"
        aria-invalid={Boolean(error)}
        disabled={!wardsReady}
        value=""
        onChange={(event) => onChange([...value, event.target.value])}
        className="mt-2 h-11 w-full max-w-sm cursor-pointer rounded-full bg-cream px-4 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-grape disabled:cursor-not-allowed"
      >
        <option value="">{!province ? "Chọn tỉnh / thành phố trước" : wardsReady ? `Thêm phường, xã ở ${placeText(province)}` : failed ? "Chưa tải được" : "Đang tải…"}</option>
        <WardOptions wards={wards} exclude={value} />
      </select>
      {failed && <DivisionError onRetry={retry} />}
      {error && <p className="mt-1.5 pl-1 text-xs font-bold text-alert">{error}</p>}
    </fieldset>
  );
}
