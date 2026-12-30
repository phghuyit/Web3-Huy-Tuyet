"use client";

import { useDivisions } from "@/lib/useDivisions";
import Field from "./Field";

const GROUPS = [
  { type: "phường", label: "Phường" },
  { type: "xã", label: "Xã" },
  { type: "đặc khu", label: "Đặc khu" },
];

// Phường/xã xếp theo nhóm; exclude: các tên đã chọn rồi
export function WardOptions({ wards, exclude = [] }) {
  return GROUPS.map(({ type, label }) => {
    const list = wards.filter((w) => w.division_type === type && !exclude.includes(w.name));
    return list.length > 0 && (
      <optgroup key={type} label={label}>
        {list.map((w) => <option key={w.code} value={w.name}>{w.name}</option>)}
      </optgroup>
    );
  });
}

export function DivisionError({ onRetry }) {
  return (
    <p role="alert" className="text-sm font-bold text-alert sm:col-span-full">
      Chưa tải được danh sách tỉnh, phường xã.{" "}
      <button type="button" onClick={onRetry} className="min-h-9 cursor-pointer underline">Thử lại</button>
    </p>
  );
}

// Hai ô chọn Tỉnh / Thành phố và Phường / Xã. Đổi tỉnh thì phường/xã được xóa để chọn lại.
// Control: ô nhập của từng khu (Field, FormField...), phải nhận as="select". any: chữ của lựa chọn trống khi dùng làm bộ lọc.
export default function AddressSelects({ province, ward, onChange, Control = Field, any, errors = {}, required = false }) {
  const { provinces, wards, provincesReady, wardsReady, failed, retry } = useDivisions(province);
  // Giá trị chưa có trong danh sách: đang tải, hoặc là địa chỉ cũ trước khi sáp nhập
  const extra = (value, list, ready) => value && !list.some((item) => item.name === value) && <option value={value}>{ready ? `${value} (địa chỉ cũ)` : value}</option>;
  const loading = !failed && "Đang tải…";
  return (
    <>
      <Control as="select" label="Tỉnh / Thành phố" name="province" required={required} value={province} error={errors.province} onChange={(e) => onChange({ province: e.target.value, ward: "" })}>
        <option value="">{provincesReady ? (any ?? "Chọn tỉnh / thành phố") : loading || "Chưa tải được"}</option>
        {extra(province, provinces, provincesReady)}
        {provinces.map((p) => <option key={p.code} value={p.name}>{p.name}</option>)}
      </Control>
      <Control as="select" label="Phường / Xã" name="ward" required={required} disabled={!province} value={ward} error={errors.ward} onChange={(e) => onChange({ province, ward: e.target.value })}>
        <option value="">{!province ? "Chọn tỉnh trước" : wardsReady ? (any ?? "Chọn phường / xã") : loading || "Chưa tải được"}</option>
        {extra(ward, wards, wardsReady)}
        <WardOptions wards={wards} />
      </Control>
      {failed && <DivisionError onRetry={retry} />}
    </>
  );
}
