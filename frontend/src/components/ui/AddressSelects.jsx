"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useDivisions } from "@/lib/useDivisions";
import Icon from "./Icon";

const GROUPS = [
  { type: "phường", label: "Phường" },
  { type: "xã", label: "Xã" },
  { type: "đặc khu", label: "Đặc khu" },
];

const fold = (text = "") =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

// Phường/xã xếp theo nhóm; giữ lại để ServiceAreaPicker dùng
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

export function SearchSelect({ label, name, value, placeholder, options, grouped = false, searchable = true, disabled = false, required = false, error = "", onSelect, extraLabel = "" }) {
  const id = useId();
  const listId = `${id}-list`;
  const boxRef = useRef(null);
  const searchRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    if (searchable) searchRef.current?.focus();
    const onDown = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, searchable]);

  const toggle = () => {
    if (disabled) return;
    setQuery("");
    setOpen((prev) => !prev);
  };

  const pick = (next) => {
    onSelect(next);
    setOpen(false);
    setQuery("");
  };

  const getValue = (o) => o.value ?? o.name;
  const getLabel = (o) => o.label ?? o.name;
  const getKey = (o) => o.code ?? o.value ?? o.name;

  const q = searchable ? fold(query.trim()) : "";
  const filtered = useMemo(
    () => (q ? options.filter((o) => fold(o.label ?? o.name).includes(q)) : options),
    [options, q],
  );

  const sections = grouped
    ? GROUPS.map(({ type, label: groupLabel }) => ({
        key: type,
        label: groupLabel,
        items: filtered.filter((o) => o.division_type === type),
      })).filter((g) => g.items.length > 0)
    : [{ key: "all", label: "", items: filtered }];

  const selectedOption = options.find((o) => getValue(o) === value);
  const display = extraLabel || (selectedOption ? getLabel(selectedOption) : value) || placeholder;

  return (
    <div ref={boxRef} className="relative">
      <label htmlFor={id} className="mb-1.5 block pl-1 text-sm font-extrabold">
        {label}
      </label>
      <input
        type="text"
        name={name}
        value={value}
        disabled={disabled}
        required={required && !disabled}
        onChange={() => {}}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
      />
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={toggle}
        className={`flex h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border-2 bg-white px-4 text-left font-bold outline-none transition-colors focus-visible:border-cocoa disabled:cursor-not-allowed disabled:bg-cream disabled:text-cocoa/55 ${error ? "border-alert" : open ? "border-cocoa" : "border-cocoa/20"}`}
      >
        <span className={`truncate ${value ? "text-cocoa" : "text-cocoa/75"}`}>{display}</span>
        <Icon name="chevron" className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="modal-pop absolute left-0 right-0 top-full z-50 mt-2 rounded-2xl border-2 border-cocoa bg-white p-2 shadow-soft">
          {searchable && (
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm nhanh (vd: ho chi minh)..."
              aria-label={`Tìm trong ${label}`}
              className="mb-2 h-10 w-full rounded-xl border-2 border-cocoa/15 bg-cream/60 px-3 text-sm font-bold outline-none focus:border-cocoa"
            />
          )}
          <ul id={listId} role="listbox" aria-label={label} className="max-h-60 overflow-y-auto space-y-0.5 pr-1">
            {!q && (
              <li role="option" aria-selected={!value}>
                <button
                  type="button"
                  onClick={() => pick("")}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-bold hover:bg-lilac ${!value ? "bg-lilac/60" : ""}`}
                >
                  <span>{placeholder}</span>
                  {!value && <Icon name="check" className="size-4 shrink-0" />}
                </button>
              </li>
            )}
            {sections.length === 0 ? (
              <li className="px-3 py-4 text-center text-sm text-cocoa/60">Không tìm thấy kết quả</li>
            ) : (
              sections.map((section) => (
                <li key={section.key} role="presentation">
                  {section.label && (
                    <p className="px-3 pt-2 pb-1 text-xs font-extrabold tracking-wide text-cocoa/55 uppercase">
                      {section.label}
                    </p>
                  )}
                  <ul role="group" aria-label={section.label || undefined}>
                    {section.items.map((item) => {
                      const itemValue = getValue(item);
                      const active = itemValue === value;
                      return (
                        <li key={getKey(item)} role="option" aria-selected={active}>
                          <button
                            type="button"
                            onClick={() => pick(itemValue)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-bold hover:bg-lilac ${active ? "bg-lilac/60" : ""}`}
                          >
                            <span className="truncate">{getLabel(item)}</span>
                            {active && <Icon name="check" className="size-4 shrink-0" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))
            )}
          </ul>
        </div>
      )}

      {error && <p className="mt-1.5 pl-1 text-sm font-bold text-alert">{error}</p>}
    </div>
  );
}

// Hai ô chọn Tỉnh / Thành phố và Phường / Xã (dropdown custom có tìm nhanh, tương thích tốt webview & mọi trình duyệt).
// Đổi tỉnh thì phường/xã được xóa để chọn lại.
export default function AddressSelects({ province, ward, onChange, any, errors = {}, required = false }) {
  const { provinces, wards, provincesReady, wardsReady, failed, retry } = useDivisions(province);
  const loading = !failed && "Đang tải…";
  const extraLabel = (value, list, ready) =>
    value && !list.some((item) => item.name === value) ? (ready ? `${value} (địa chỉ cũ)` : value) : "";

  return (
    <>
      <SearchSelect
        label="Tỉnh / Thành phố"
        name="province"
        value={province}
        placeholder={provincesReady ? (any ?? "Chọn tỉnh / thành phố") : loading || "Chưa tải được"}
        extraLabel={extraLabel(province, provinces, provincesReady)}
        options={provinces}
        required={required}
        error={errors.province}
        onSelect={(next) => onChange({ province: next, ward: "" })}
      />
      <SearchSelect
        label="Phường / Xã"
        name="ward"
        value={ward}
        placeholder={!province ? "Chọn tỉnh trước" : wardsReady ? (any ?? "Chọn phường / xã") : loading || "Chưa tải được"}
        extraLabel={extraLabel(ward, wards, wardsReady)}
        options={wards}
        grouped
        disabled={!province}
        required={required}
        error={errors.ward}
        onSelect={(next) => onChange({ province, ward: next })}
      />
      {failed && <DivisionError onRetry={retry} />}
    </>
  );
}
