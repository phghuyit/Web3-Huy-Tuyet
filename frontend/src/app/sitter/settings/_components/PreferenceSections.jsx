"use client";

import { useState } from "react";
import { RESPONSE_TIMES } from "@/lib/mock/sitterSettings";
import ServiceAreaPicker from "../../_components/ServiceAreaPicker";
import { SectionTitle, SURFACE, Toggle } from "../../_components/ui";
import ConfirmDialog from "./ConfirmDialog";

const NOTIFICATIONS = [
  { key: "newBooking", label: "Đơn đặt lịch mới", description: "Báo ngay khi có khách gửi yêu cầu" },
  { key: "message", label: "Tin nhắn mới", description: "Khi khách nhắn cho bạn" },
  { key: "reminder", label: "Nhắc lịch chăm sóc", description: "Nhắc trước ca chăm sóc 1 giờ" },
  { key: "payment", label: "Thanh toán", description: "Khi tiền về hoặc có thay đổi về thanh toán" },
  { key: "review", label: "Đánh giá mới", description: "Khi khách để lại đánh giá" },
];
const CHANNELS = [
  { key: "web", label: "Thông báo trên web", description: "Hiện ở chuông thông báo khi bạn đang mở PawMew" },
  { key: "email", label: "Gửi qua email", description: "Tóm tắt gửi về hộp thư của bạn" },
];
const ANIMALS = [
  { id: "dog", label: "Chó" },
  { id: "cat", label: "Mèo" },
  { id: "small", label: "Thú nhỏ" },
];

function Chips({ legend, options, value, onChange, error }) {
  const toggle = (id) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  return (
    <fieldset className="py-3">
      <legend className="font-bold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.id} className="cursor-pointer rounded-full bg-cream px-3.5 py-1.5 text-sm font-bold transition hover:bg-lilac/50 has-checked:bg-lilac has-checked:text-grape has-focus-visible:outline-2 has-focus-visible:outline-grape">
            <input type="checkbox" checked={value.includes(option.id)} onChange={() => toggle(option.id)} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-xs font-bold text-alert">{error}</p>}
    </fieldset>
  );
}

// Thông báo
export function NotificationSection({ value, onChange }) {
  const set = (key) => (checked) => onChange({ ...value, [key]: checked });
  return (
    <section id="notifications" aria-labelledby="notify-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle id="notify-title" icon="bell" tone="bg-peach" title="Thông báo" subtitle="Chọn những gì bạn muốn được báo" />
      <div className="divide-y divide-cocoa/10">
        {NOTIFICATIONS.map((item) => (
          <Toggle key={item.key} checked={value[item.key]} onChange={set(item.key)} label={item.label} description={item.description} />
        ))}
      </div>
      <h3 className="mt-4 text-sm font-extrabold text-cocoa/80">Nhận thông báo qua</h3>
      <div className="divide-y divide-cocoa/10">
        {CHANNELS.map((item) => (
          <Toggle key={item.key} checked={value[item.key]} onChange={set(item.key)} label={item.label} description={item.description} />
        ))}
      </div>
    </section>
  );
}

// Tùy chọn nhận đơn. Tắt "Đang nhận đơn" cần xác nhận.
export function BookingSection({ value, onChange, errors, province }) {
  const [confirmPause, setConfirmPause] = useState(false);
  const set = (key) => (next) => onChange({ ...value, [key]: next });

  return (
    <section id="booking" aria-labelledby="booking-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle id="booking-title" icon="inbox" tone="bg-lilac" title="Tùy chọn nhận đơn" subtitle="Khách chỉ thấy và đặt được bạn theo các tùy chọn này" />
      <div className="divide-y divide-cocoa/10">
        <Toggle
          checked={value.isAcceptingBookings}
          onChange={(next) => (next ? set("isAcceptingBookings")(true) : setConfirmPause(true))}
          label="Đang nhận đơn mới"
          description={value.isAcceptingBookings ? "Hồ sơ của bạn đang hiện trong kết quả tìm kiếm" : "Đang tạm ngưng: khách không tìm thấy và không đặt được bạn"}
        />
        <Toggle checked={false} disabled onChange={() => {}} label="Tự động nhận đơn" description="PawMew chưa hỗ trợ: bạn vẫn cần tự xác nhận từng đơn." />
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div>
            <label htmlFor="response-time" className="font-bold">Thời gian phản hồi</label>
            <p className="text-sm text-cocoa/80">Hiện trên hồ sơ để khách biết khi nào bạn trả lời</p>
          </div>
          <select id="response-time" value={value.responseTime} onChange={(event) => set("responseTime")(event.target.value)} className="h-11 cursor-pointer rounded-full bg-cream px-4 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-grape">
            {RESPONSE_TIMES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </div>
        <ServiceAreaPicker province={province} value={value.serviceAreas} onChange={set("serviceAreas")} error={errors.serviceAreas} className="py-3" />
        <Chips legend="Loài thú cưng nhận chăm sóc" options={ANIMALS} value={value.animals} onChange={set("animals")} error={errors.animals} />
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div>
            <p id="max-pets-label" className="font-bold">Số bé tối đa cùng lúc</p>
            <p className="text-sm text-cocoa/80">Áp dụng khi mở ngày mới ở Lịch chăm sóc</p>
          </div>
          <div role="group" aria-labelledby="max-pets-label" className="flex items-center gap-1 rounded-full bg-cream p-1">
            <button type="button" aria-label="Giảm" disabled={value.maxPets <= 1} onClick={() => set("maxPets")(value.maxPets - 1)} className="grid size-9 cursor-pointer place-items-center rounded-full text-lg font-extrabold transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40">−</button>
            <output aria-live="polite" className="w-8 text-center font-display text-lg font-extrabold">{value.maxPets}</output>
            <button type="button" aria-label="Tăng" disabled={value.maxPets >= 6} onClick={() => set("maxPets")(value.maxPets + 1)} className="grid size-9 cursor-pointer place-items-center rounded-full text-lg font-extrabold transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40">+</button>
          </div>
        </div>
      </div>

      {confirmPause && (
        <ConfirmDialog
          title="Tạm ngưng nhận đơn?"
          confirmLabel="Tạm ngưng"
          onClose={() => setConfirmPause(false)}
          onConfirm={() => {
            set("isAcceptingBookings")(false);
            setConfirmPause(false);
          }}
        >
          <p>Khách sẽ không tìm thấy và không gửi được yêu cầu mới cho bạn. Các đơn đã nhận vẫn giữ nguyên.</p>
          <p>Thay đổi chỉ áp dụng sau khi bạn bấm <b>Lưu thay đổi</b>.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}

// Hiển thị & ngôn ngữ
export function DisplaySection({ value, onChange }) {
  const set = (key) => (next) => onChange({ ...value, [key]: next });
  return (
    <section id="display" aria-labelledby="display-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle id="display-title" icon="globe" tone="bg-mint" title="Ngôn ngữ & hiển thị" />
      <div className="divide-y divide-cocoa/10">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <label htmlFor="language" className="font-bold">Ngôn ngữ</label>
          <select id="language" value={value.language} onChange={(event) => set("language")(event.target.value)} className="h-11 cursor-pointer rounded-full bg-cream px-4 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-grape">
            <option value="vi">Tiếng Việt</option>
            <option value="en" disabled>English (chưa hỗ trợ)</option>
          </select>
        </div>
        <Toggle checked={value.showEarningsOnOverview} onChange={set("showEarningsOnOverview")} label="Hiện thu nhập ở trang Tổng quan" description="Tắt nếu bạn hay mở PawMew ở nơi đông người" />
        <Toggle checked={value.compactCards} onChange={set("compactCards")} label="Danh sách đơn gọn" description="Thu nhỏ thẻ đơn để xem được nhiều đơn hơn" />
      </div>
    </section>
  );
}
