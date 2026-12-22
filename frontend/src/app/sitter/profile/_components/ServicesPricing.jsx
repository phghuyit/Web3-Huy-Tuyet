"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { btn, SERVICE_TONE } from "../../_components/overview/shared";
import { SectionTitle, SURFACE, Toggle } from "../../_components/ui";

const SERVICE_ICONS = { BOARDING: "home", WALKING: "paw", DROP_IN: "bowl", GROOMING: "heart" };

function validate(list) {
  const errors = {};
  list.forEach((item) => {
    if (!(item.basePrice >= 10000 && item.basePrice <= 5000000)) errors[item.id] = "Giá từ 10.000đ đến 5.000.000đ.";
    else if (item.basePrice % 1000) errors[item.id] = "Giá làm tròn đến nghìn đồng.";
  });
  if (!list.some((item) => item.isActive)) errors.all = "Cần mở ít nhất 1 dịch vụ để khách đặt được.";
  return errors;
}

// Dịch vụ & bảng giá: xem, bật / tạm ngưng, sửa giá + mô tả rồi lưu một lần
export default function ServicesPricing({ services, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(services);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const list = editing ? draft : services;

  const update = (id, changes) => setDraft((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  const start = () => {
    setDraft(services);
    setErrors({});
    setEditing(true);
  };
  const save = async () => {
    const next = validate(draft);
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } catch {
      setErrors({ all: "Chưa lưu được bảng giá, thử lại nhé." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="services" aria-labelledby="services-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle
        id="services-title"
        icon="tag"
        tone="bg-lilac"
        title="Dịch vụ & bảng giá"
        subtitle="Khách thấy giá này khi đặt lịch"
        action={
          editing ? (
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(false)} className={btn("outline")}>Hủy</button>
              <button type="button" onClick={save} disabled={saving} className={btn("primary")}>{saving ? "Đang lưu…" : "Lưu bảng giá"}</button>
            </div>
          ) : (
            <button type="button" onClick={start} className={btn("soft")}>
              <Icon name="edit" className="size-4" />
              Cập nhật giá
            </button>
          )
        }
      />
      {errors.all && <p role="alert" className="mb-3 rounded-2xl bg-[#fde4e1] px-4 py-2.5 text-sm font-bold text-alert">{errors.all}</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((item) => (
          <li key={item.id} className={`rounded-[20px] p-4 transition ${item.isActive ? "bg-cream/70" : "bg-[#f3eeea]"}`}>
            <div className="flex items-start gap-3">
              <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${SERVICE_TONE[item.serviceType]}`}>
                <Icon name={SERVICE_ICONS[item.serviceType]} className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold">{SERVICE_LABELS[item.serviceType]}</p>
                <p className={`text-xs font-extrabold ${item.isActive ? "text-[#2f5d27]" : "text-cocoa/70"}`}>{item.isActive ? "● Đang nhận đơn" : "○ Tạm ngưng"}</p>
              </div>
              {!editing && (
                <p className="shrink-0 text-right">
                  <span className="block font-display text-lg leading-tight font-extrabold text-grape">{formatVnd(item.basePrice)}</span>
                  <span className="text-xs text-cocoa/75">/{item.unit}</span>
                </p>
              )}
            </div>
            {editing ? (
              <div className="mt-3 space-y-2">
                <label className="block">
                  <span className="mb-1 block pl-1 text-xs font-bold">Giá mỗi {item.unit} (đồng)</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={10000}
                    step={1000}
                    value={item.basePrice}
                    onChange={(event) => update(item.id, { basePrice: Number(event.target.value) })}
                    aria-invalid={Boolean(errors[item.id])}
                    className={`h-10 w-full rounded-xl border bg-white px-3 text-sm font-bold outline-none focus-visible:border-grape focus-visible:ring-2 focus-visible:ring-grape/25 ${errors[item.id] ? "border-alert" : "border-cocoa/20"}`}
                  />
                  {errors[item.id] && <span className="mt-1 block pl-1 text-xs font-bold text-alert">{errors[item.id]}</span>}
                </label>
                <label className="block">
                  <span className="mb-1 block pl-1 text-xs font-bold">Mô tả</span>
                  <textarea rows={2} maxLength={200} value={item.description} onChange={(event) => update(item.id, { description: event.target.value })} className="w-full resize-none rounded-xl border border-cocoa/20 bg-white px-3 py-2 text-sm outline-none focus-visible:border-grape focus-visible:ring-2 focus-visible:ring-grape/25" />
                </label>
                <Toggle checked={item.isActive} onChange={(value) => update(item.id, { isActive: value })} label="Nhận đơn dịch vụ này" />
              </div>
            ) : (
              <p className="mt-2 text-sm text-cocoa/85">{item.description}</p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-cocoa/75">Hiện PawMew hỗ trợ 4 loại dịch vụ trên. Trông giữ ban ngày và chăm sóc dài ngày sẽ có khi hệ thống mở thêm loại dịch vụ.</p>
    </section>
  );
}
