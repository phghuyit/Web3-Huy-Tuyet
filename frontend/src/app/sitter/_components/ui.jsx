"use client";

import { useId } from "react";
import DateInput from "@/components/ui/DateInput";
import { CatFace, DogFace } from "@/components/art/Mascots";
import Icon from "@/components/ui/Icon";
import { PawLoader } from "@/components/ui/States";
import { btn } from "./overview/shared";

// Bộ khung dùng chung cho các trang của khu bảo mẫu: thẻ trắng bo 24px, bóng mềm, không kẻ viền đậm.
export const SURFACE = "rounded-[24px] bg-white p-5 shadow-soft sm:p-6";

// Banner đầu trang: icon + tiêu đề + mô tả, bên dưới (children) là các chỉ số nhanh
export function PageHeader({ icon, title, description, actions, children }) {
  return (
    <section aria-labelledby="page-title" className="relative overflow-hidden rounded-[24px] bg-lilac px-5 py-6 sm:px-8 sm:py-8">
      <Icon name="paw" className="pointer-events-none absolute -top-4 -right-4 size-32 rotate-12 text-white/40" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-[20px] bg-white text-grape shadow-soft">
            <Icon name={icon} className="size-7" />
          </span>
          <div className="min-w-0">
            <h1 id="page-title" className="text-3xl leading-tight font-extrabold sm:text-4xl">{title}</h1>
            <p className="mt-1.5 max-w-xl text-cocoa/85">{description}</p>
          </div>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children && <div className="relative mt-6">{children}</div>}
    </section>
  );
}

// Ô chỉ số nhỏ trong banner
export function HeaderStat({ icon, tone, value, label, alert }) {
  return (
    <li className="flex items-center gap-3 rounded-[20px] bg-white/85 px-4 py-3">
      <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${tone}`}>
        <Icon name={icon} className="size-5" />
      </span>
      <div className="min-w-0">
        <p className={`font-display text-2xl leading-none font-extrabold ${alert ? "text-alert" : ""}`}>{value}</p>
        <p className="mt-1 text-sm leading-snug font-bold text-cocoa/80">{label}</p>
      </div>
    </li>
  );
}

// Tiêu đề một khối: icon trên nền màu + tên + mô tả + thao tác bên phải
export function SectionTitle({ id, icon, tone = "bg-lilac", title, subtitle, action }) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${tone}`}>
          <Icon name={icon} className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 id={id} className="text-lg leading-tight font-bold sm:text-xl">{title}</h2>
          {subtitle && <p className="text-sm text-cocoa/80">{subtitle}</p>}
        </div>
      </div>
      {action}
    </header>
  );
}

// Công tắc bật / tắt (role="switch")
export function Toggle({ checked, onChange, label, description, disabled }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p id={`${id}-label`} className="font-bold">{label}</p>
        {description && <p id={`${id}-desc`} className="text-sm text-cocoa/80">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${checked ? "bg-grape" : "bg-[#ddd3cb]"}`}
      >
        <span className={`size-6 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

const INPUT = "w-full rounded-2xl border bg-white px-4 text-sm outline-none transition focus-visible:border-grape focus-visible:ring-2 focus-visible:ring-grape/25 disabled:bg-cream read-only:bg-cream";

// Ô nhập có nhãn + lỗi. as: "input" | "textarea" | "select"
export function FormField({ label, error, hint, as = "input", className = "", children, ...props }) {
  const id = useId();
  const noteId = `${id}-note`;
  const Tag = props.type === "date" ? DateInput : as;
  const shape = as === "textarea" ? "min-h-28 resize-y py-3" : "h-11";
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block pl-1 text-sm font-bold">{label}</label>
      <Tag
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? noteId : undefined}
        className={`${INPUT} ${shape} ${as === "select" ? "cursor-pointer" : ""} ${error ? "border-alert" : "border-cocoa/20"}`}
        {...props}
      >
        {children}
      </Tag>
      {(error || hint) && (
        <p id={noteId} className={`mt-1 pl-1 text-xs ${error ? "font-bold text-alert" : "text-cocoa/75"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

// Dòng báo kết quả (lưu thành công / lỗi), đọc được bằng trình đọc màn hình
export function Notice({ message, tone = "success" }) {
  return (
    <p
      role="status"
      className={
        message
          ? `flex items-center gap-2 rounded-[20px] px-4 py-3 text-sm font-bold ${tone === "error" ? "bg-[#fde4e1] text-alert" : "bg-mint text-[#2f5d27]"}`
          : "sr-only"
      }
    >
      {message && <Icon name={tone === "error" ? "close" : "check"} className="size-4 shrink-0" />}
      {message}
    </p>
  );
}

// Trạng thái trống có chó mèo
export function EmptyMascot({ title, children, action, compact }) {
  return (
    <div className={`flex flex-col items-center text-center ${compact ? "px-4 py-8" : "px-6 py-12"}`}>
      <div className="flex items-end">
        <DogFace className="w-20" />
        <CatFace sleepy fur="#dcd0ff" className="-ml-3 w-16" />
      </div>
      <p className="mt-3 font-display text-xl font-bold">{title}</p>
      {children && <p className="mt-1 max-w-sm text-sm text-cocoa/80">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// Bọc nội dung trang theo trạng thái tải dữ liệu: loading → PawLoader, error → nút thử lại
export function DataState({ status, reload, label = "Đang tải…", children }) {
  if (status === "loading") return <PawLoader label={label} />;
  if (status === "error")
    return (
      <div className={`${SURFACE} text-center`}>
        <p className="font-bold">Chưa tải được dữ liệu. Kiểm tra kết nối rồi thử lại nhé.</p>
        <button type="button" onClick={reload} className={`${btn("primary")} mt-4`}>Thử lại</button>
      </div>
    );
  return children;
}

// Nhóm nút lọc dạng viên (radio): đang chọn nền tím nhạt, chữ tím đậm
// wrap=false: luôn một hàng ngang, kéo/cuộn ngang khi không đủ chỗ (vd cột danh sách hẹp)
export function FilterPills({ label, options, value, onChange, name, wrap = true }) {
  return (
    <div role="radiogroup" aria-label={label} className={`-mx-1 flex gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 [scrollbar-width:none] ${wrap ? "sm:flex-wrap" : ""}`}>
      {options.map((option) => (
        <label
          key={option.id}
          className="relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-cream px-3.5 text-sm font-extrabold whitespace-nowrap text-cocoa/85 transition hover:bg-lilac/50 has-checked:bg-lilac has-checked:text-grape has-focus-visible:outline-2 has-focus-visible:outline-grape"
        >
          <input type="radio" name={name} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)} className="sr-only" />
          {option.label}
          {option.count !== undefined && <span className="rounded-full bg-white px-1.5 text-xs leading-5">{option.count}</span>}
        </label>
      ))}
    </div>
  );
}

// Ô tìm kiếm tròn có icon kính lúp
export function SearchInput({ value, onChange, placeholder, label = "Tìm kiếm" }) {
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-grape" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-full bg-cream pr-4 pl-10 text-sm font-bold outline-none transition placeholder:font-normal placeholder:text-cocoa/60 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-grape"
      />
    </label>
  );
}

// Bỏ dấu để tìm không dấu: "Hoàng" -> "hoang"
export const normalize = (text = "") => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
