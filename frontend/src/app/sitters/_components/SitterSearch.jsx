"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import { ANIMALS, formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS, SERVICE_UNITS, SITTERS } from "@/lib/mock/sitters";
import SitterAvatar from "./SitterAvatar";

const cheapest = (list) => list.reduce((min, item) => (item.price < min.price ? item : min));
const PRICE_MIN = 40000;
const PRICE_MAX = 300000; // kéo hết cỡ = không giới hạn
const input = "h-12 w-full rounded-2xl border-2 border-cocoa/20 bg-white px-4 font-bold outline-none focus:border-cocoa";

function Select({ label, value, onChange, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block pl-1 text-sm font-extrabold">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={input}>
        {children}
      </select>
    </label>
  );
}

export default function SitterSearch() {
  const params = useSearchParams();
  const [filters, setFilters] = useState({
    province: "",
    district: "",
    animal: ANIMALS.some((a) => a.id === params.get("animal")) ? params.get("animal") : "",
    service: SERVICE_LABELS[params.get("service")] ? params.get("service") : "",
    maxPrice: "",
    date: /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") ?? "") ? params.get("date") : "",
    endDate: /^\d{4}-\d{2}-\d{2}$/.test(params.get("endDate") ?? "") ? params.get("endDate") : "",
  });
  const set = (key) => (value) => setFilters((prev) => ({ ...prev, [key]: value, ...(key === "province" ? { district: "" } : {}) }));

  const provinces = [...new Set(SITTERS.map((s) => s.province))];
  const districts = [...new Set(SITTERS.filter((s) => s.province === filters.province).map((s) => s.district))];

  const results = useMemo(() => {
    const max = Number(filters.maxPrice) || Infinity;
    // Ngày gửi và ngày đón đều không được trùng ngày nghỉ của bảo mẫu
    const weekdays = [filters.date, filters.endDate].filter(Boolean).map((day) => new Date(`${day}T00:00:00`).getDay());
    return SITTERS.map((sitter) => ({
      sitter,
      matched: sitter.services.filter(
        (s) => (!filters.service || s.type === filters.service) && (!filters.animal || s.animal === filters.animal) && s.price <= max,
      ),
    }))
      .filter(({ sitter, matched }) => matched.length > 0
        && (!filters.province || sitter.province === filters.province)
        && (!filters.district || sitter.district === filters.district)
        && weekdays.every((weekday) => !sitter.offDays.includes(weekday)))
      .sort((a, b) => b.sitter.rating - a.sitter.rating);
  }, [filters]);

  const reset = () => setFilters({ province: "", district: "", animal: "", service: "", maxPrice: "", date: "", endDate: "" });

  return (
    <>
      <div className="rounded-[28px] border-2 border-cocoa bg-white p-5 shadow-soft sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Select label="Tỉnh / Thành phố" value={filters.province} onChange={set("province")}>
            <option value="">Tất cả</option>
            {provinces.map((p) => <option key={p}>{p}</option>)}
          </Select>
          <Select label="Quận / Huyện" value={filters.district} onChange={set("district")}>
            <option value="">{filters.province ? "Tất cả" : "Chọn tỉnh trước"}</option>
            {districts.map((d) => <option key={d}>{d}</option>)}
          </Select>
          <Select label="Dịch vụ" value={filters.service} onChange={set("service")}>
            <option value="">Tất cả</option>
            {Object.entries(SERVICE_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </Select>
          <fieldset>
            <legend className="mb-1.5 pl-1 text-sm font-extrabold">Bé nhà bạn</legend>
            <div className="flex h-12 gap-1 rounded-full bg-cream p-1">
              {[{ id: "", name: "Tất cả" }, ...ANIMALS].map((a) => (
                <label key={a.id} className="flex flex-auto cursor-pointer items-center justify-center rounded-full px-2.5 text-sm font-extrabold whitespace-nowrap has-checked:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-cocoa">
                  <input type="radio" name="animal" value={a.id} checked={filters.animal === a.id} onChange={() => set("animal")(a.id)} className="sr-only" />
                  {a.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-1.5 block pl-1 text-sm font-extrabold">Ngày gửi</span>
            <input type="date" value={filters.date} onChange={(event) => set("date")(event.target.value)} className={input} />
          </label>
          <label className="block">
            <span className="mb-1.5 block pl-1 text-sm font-extrabold">Ngày đón</span>
            <input type="date" min={filters.date || undefined} value={filters.endDate} onChange={(event) => set("endDate")(event.target.value)} className={input} />
          </label>
          <div>
            <div className="mb-1.5 flex items-baseline justify-between pl-1">
              <label htmlFor="max-price" className="text-sm font-extrabold">Giá tối đa</label>
              <output htmlFor="max-price" className="text-sm font-extrabold">{filters.maxPrice ? `Đến ${formatVnd(Number(filters.maxPrice))}` : "Không giới hạn"}</output>
            </div>
            <div className="flex h-12 items-center rounded-2xl border-2 border-cocoa/20 bg-white px-4">
              <input
                id="max-price"
                type="range"
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={10000}
                value={Number(filters.maxPrice) || PRICE_MAX}
                onChange={(event) => set("maxPrice")(Number(event.target.value) >= PRICE_MAX ? "" : event.target.value)}
                className="price-range w-full"
              />
            </div>
            <div className="mt-1 flex justify-between px-1 text-xs text-cocoa/60">
              <span>{formatVnd(PRICE_MIN)}</span>
              <span>{formatVnd(PRICE_MAX)}+</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <p className="font-bold" aria-live="polite">Có {results.length} bảo mẫu phù hợp</p>
        <button type="button" onClick={reset} className={button("danger", "sm")}>Xoá bộ lọc</button>
      </div>

      {results.length === 0 ? (
        <p className="mt-6 rounded-[28px] border-2 border-dashed border-cocoa/25 p-10 text-center text-cocoa/75">
          Chưa có bảo mẫu nào phù hợp. Thử nới bộ lọc giá, khu vực hoặc ngày nhé.
        </p>
      ) : (
        <ul className="mt-4 grid gap-5 md:grid-cols-2">
          {results.map(({ sitter, matched }) => (
            <li key={sitter.id}>
              <article className="flex h-full flex-col rounded-[28px] border-2 border-cocoa/15 bg-white p-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-soft">
                <div className="flex items-start gap-4">
                  <SitterAvatar sitter={sitter} />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-2xl font-extrabold">{sitter.name}</h2>
                    <p className="flex items-center gap-1.5 text-sm text-cocoa/75">
                      <Icon name="pin" className="size-4 shrink-0" />
                      {sitter.district}, {sitter.province}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm font-bold">
                      <span className="flex items-center gap-1"><Icon name="star" filled className="size-4 text-[#ffb400]" />{sitter.rating} ({sitter.ratingCount})</span>
                      <span>{sitter.experienceYears} năm kinh nghiệm</span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border-2 border-cocoa bg-mint px-2.5 py-0.5 text-xs font-extrabold">Đã xác minh</span>
                </div>
                <p className="mt-3 line-clamp-2 text-cocoa/80">{sitter.bio}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {[...new Set(matched.map((s) => s.type))].map((type) => (
                    <li key={type} className="rounded-full bg-cream px-3 py-1 text-sm font-bold">
                      {SERVICE_LABELS[type]}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                  <p className="font-display text-lg font-extrabold">
                    Từ {formatVnd(cheapest(matched).price)}/{SERVICE_UNITS[cheapest(matched).type]}
                  </p>
                  <Link href={`/sitters/${sitter.id}`} className={button("pink", "sm")}>
                    Xem hồ sơ
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
