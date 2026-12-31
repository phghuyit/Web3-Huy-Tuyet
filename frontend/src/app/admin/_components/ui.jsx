"use client";

import { useEffect, useId, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import Photo, { initials } from "@/components/ui/Photo";

const TONES = {
  amber: "bg-[#fdefd3] text-[#8a4b00]",
  red: "bg-[#fce4e2] text-[#ab2a22]",
  green: "bg-[#dcf2e6] text-[#12603f]",
  blue: "bg-[#e1ebfb] text-[#23509c]",
  violet: "bg-[#eee4f9] text-[#6b35a0]",
  gray: "bg-[#ebebe8] text-[#50545d]",
};

// Nhãn trạng thái: map là một bảng trong labels.js
export function Status({ map, value }) {
  const [label, tone] = map[value] ?? [value, "gray"];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}>{label}</span>;
}

export function IconTile({ name, tone, className = "size-11" }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl ${TONES[tone]} ${className}`}>
      <Icon name={name} />
    </span>
  );
}

const AVATARS = ["bg-[#c2571b]", "bg-[#2f62b8]", "bg-[#13765b]", "bg-[#8045b3]", "bg-[#b23a5e]", "bg-[#77610f]", "bg-[#3d5a73]"];
export function Avatar({ name = "", src, className = "size-9 text-xs" }) {
  const tone = AVATARS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATARS.length];
  return <Photo src={src} alt="" fallbackText={initials(name) || "?"} tone={`${tone} text-white`} className={`shrink-0 rounded-full ${className}`} />;
}

export function Person({ name, sub, src, size }) {
  return (
    <span className="flex min-w-0 items-center gap-3 text-left">
      <Avatar name={name} src={src} className={size} />
      <span className="min-w-0">
        <span className="block font-semibold">{name}</span>
        {sub && <span className="block text-[13px] break-words text-admin-mute">{sub}</span>}
      </span>
    </span>
  );
}

export function PageHeader({ title, note, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl leading-tight font-bold">{title}</h1>
        {note && <p className="mt-1 text-admin-mute">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2.5">{children}</div>}
    </div>
  );
}

export function Card({ title, aside, className = "", children }) {
  return (
    <section className={`min-w-0 rounded-xl border border-admin-line bg-white p-5 ${className}`}>
      {title && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold">{title}</h2>
          {aside && <div className="text-[13px] text-admin-mute">{aside}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

const BUTTONS = {
  primary: "border-admin-accent bg-admin-accent text-white hover:bg-[#ad3e1b]",
  plain: "border-admin-line2 bg-white hover:bg-admin-bg",
  danger: "border-[#ab2a22] bg-white text-[#ab2a22] hover:bg-[#fdf1f0]",
};
export function Button({ kind = "plain", icon, className = "", children, ...props }) {
  return (
    <button type="button" className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${BUTTONS[kind]} ${className}`} {...props}>
      {icon && <Icon name={icon} className="size-4.5 shrink-0" />}
      {children}
    </button>
  );
}
export function TextButton({ className = "", ...props }) {
  return <button type="button" className={`min-h-9 cursor-pointer font-semibold text-admin-accent hover:underline ${className}`} {...props} />;
}

export function Kpi({ icon, tone, label, value, note }) {
  return (
    <div className="flex gap-3.5 rounded-xl border border-admin-line bg-white p-5">
      <IconTile name={icon} tone={tone} />
      <div className="min-w-0">
        <p className="text-[13px] text-admin-mute">{label}</p>
        <p className="text-[22px] leading-snug font-bold">{value}</p>
        <p className="text-[13px] text-admin-mute">{note}</p>
      </div>
    </div>
  );
}

// tabs: [{ id, label, count? }]
export function Tabs({ label, tabs, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {tabs.map((tab) => (
        <button key={tab.id} type="button" aria-pressed={tab.id === value} onClick={() => onChange(tab.id)} className={`min-h-10 cursor-pointer rounded-lg px-3.5 font-semibold transition-colors ${tab.id === value ? "bg-admin-ink text-white" : "text-admin-mute hover:bg-[#e8e8e5]"}`}>
          {tab.label}
          {tab.count > 0 && <span className="ml-1.5">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <label className="flex min-h-11 w-full items-center gap-2.5 rounded-lg border border-admin-line2 bg-white px-3.5 text-admin-mute focus-within:border-admin-accent sm:w-72">
      <Icon name="search" className="size-4.5 shrink-0" />
      <input type="search" aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-admin-ink outline-none placeholder:text-admin-mute" />
    </label>
  );
}

export function Empty({ icon = "inbox", title, children }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-xl bg-admin-bg text-admin-mute">
        <Icon name={icon} className="size-6" />
      </span>
      <p className="font-semibold">{title}</p>
      {children && <p className="max-w-sm text-[13px] text-admin-mute">{children}</p>}
    </div>
  );
}

// Các số trang cần hiện, null là dấu "…": 1 … 4 5 6 … 12
function pageList(at, pages) {
  const shown = Array.from({ length: pages }, (_, i) => i).filter((i) => pages <= 7 || i === 0 || i === pages - 1 || Math.abs(i - at) <= 1);
  return shown.flatMap((i, k) => (k > 0 && i - shown[k - 1] > 1 ? [null, i] : [i]));
}

function Pager({ label, at, pages, total, onChange }) {
  const box = "grid h-10 min-w-10 cursor-pointer place-items-center rounded-lg border px-2 font-semibold transition-colors disabled:cursor-default disabled:opacity-40";
  const idle = "border-admin-line2 bg-white text-admin-ink enabled:hover:bg-admin-bg";
  return (
    <nav aria-label={`Phân trang: ${label}`} className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-admin-line2 pt-4 text-[13px]">
      <p aria-live="polite" className="text-admin-mute">
        Hiển thị {at * PAGE + 1}–{Math.min(total, (at + 1) * PAGE)} trong tổng số {total}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" aria-label="Trang trước" disabled={at === 0} onClick={() => onChange(at - 1)} className={`${box} ${idle}`}>
          <Icon name="chevron" className="size-4 rotate-90" />
        </button>
        {pageList(at, pages).map((i, k) =>
          i === null ? (
            <span key={`gap-${k}`} aria-hidden="true" className="px-1 text-admin-mute">…</span>
          ) : (
            <button key={i} type="button" aria-label={`Trang ${i + 1}`} aria-current={i === at ? "page" : undefined} onClick={() => onChange(i)} className={`${box} ${i === at ? "border-admin-side bg-admin-side text-white" : idle}`}>
              {i + 1}
            </button>
          ),
        )}
        <button type="button" aria-label="Trang sau" disabled={at === pages - 1} onClick={() => onChange(at + 1)} className={`${box} ${idle}`}>
          <Icon name="chevron" className="size-4 -rotate-90" />
        </button>
      </div>
    </nav>
  );
}

// columns: [{ label, right?, cell(row) }]. Cột đầu là tên dòng; có onSelect thì cột đầu là nút mở chi tiết.
const PAGE = 10;
export function Table({ caption, columns, rows, rowKey = "id", onSelect, selected, empty, footer }) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const at = Math.min(page, pages - 1); // lọc bớt dòng thì tự lùi về trang còn tồn tại
  if (rows.length === 0) return empty;
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.label} scope="col" className={`border-b border-admin-line2 px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap text-admin-mute ${col.right ? "text-right" : ""}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(at * PAGE, at * PAGE + PAGE).map((row) => {
              const active = selected !== undefined && row[rowKey] === selected;
              return (
                <tr key={row[rowKey]} onClick={onSelect ? () => onSelect(row) : undefined} className={`border-b border-admin-line last:border-0 ${active ? "bg-admin-sel" : onSelect ? "hover:bg-[#fafaf8]" : ""} ${onSelect ? "cursor-pointer" : ""}`}>
                  {columns.map((col, i) => {
                    const className = `px-2.5 py-3 whitespace-nowrap ${col.right ? "text-right" : ""}`;
                    if (i > 0) return <td key={col.label} className={className}>{col.cell(row)}</td>;
                    return (
                      <th key={col.label} scope="row" className={`${className} font-normal`}>
                        {onSelect ? (
                          <button type="button" aria-pressed={selected !== undefined ? active : undefined} className="cursor-pointer text-left">
                            {col.cell(row)}
                          </button>
                        ) : (
                          col.cell(row)
                        )}
                      </th>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
          {footer && (
            <tfoot>
              <tr>
                {footer.map((cell, i) => (
                  <td key={i} className={`border-t border-admin-line2 px-2.5 py-3 font-bold whitespace-nowrap ${columns[i].right ? "text-right" : ""}`}>{cell}</td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {pages > 1 && <Pager label={caption} at={at} pages={pages} total={rows.length} onChange={setPage} />}
    </>
  );
}

// rows: [[nhãn, giá trị]]; bỏ qua dòng có giá trị null/undefined/""
export function Facts({ rows }) {
  return (
    <dl className="grid grid-cols-[minmax(7rem,2fr)_3fr] gap-x-3 gap-y-2">
      {rows
        .filter(([, value]) => value !== null && value !== undefined && value !== "")
        .map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-admin-mute">{label}</dt>
            <dd className="font-semibold break-words">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

const CONTROL = "w-full rounded-lg border border-admin-line2 bg-white px-3 font-normal text-admin-ink placeholder:text-admin-mute focus:border-admin-accent focus:outline-none";
// as: "input" | "textarea" | "select"
export function Field({ label, hint, error, as: Tag = "input", className = "", children, ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold">{label}</label>
      <Tag id={id} aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${id}-note` : undefined} className={`${CONTROL} ${Tag === "textarea" ? "py-2.5" : "h-11"} ${error ? "border-[#ab2a22]" : ""}`} {...props}>
        {Tag === "input" ? undefined : children}
      </Tag>
      {(error || hint) && <p id={`${id}-note`} className={`mt-1 text-[13px] ${error ? "text-[#ab2a22]" : "text-admin-mute"}`}>{error || hint}</p>}
    </div>
  );
}

// Hộp thoại dùng <dialog> của trình duyệt: tự giữ tiêu điểm bên trong và đóng bằng Esc
export function Dialog({ title, wide = false, onClose, footer, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-hidden rounded-xl bg-white p-0 text-admin-ink backdrop:bg-[#22242b]/50 ${wide ? "max-w-3xl" : "max-w-lg"}`}
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-admin-line px-5 py-3.5">
          <h2 id={titleId} className="text-lg font-bold">{title}</h2>
          <button type="button" aria-label="Đóng" onClick={onClose} className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-admin-bg">
            <Icon name="close" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2.5 border-t border-admin-line px-5 py-3.5">{footer}</div>}
      </div>
    </dialog>
  );
}

// Xác nhận một thao tác; có `field` thì bắt buộc nhập (lý do, ghi chú...) và truyền vào onConfirm
export function ConfirmDialog({ title, children, action, kind = "primary", field, onConfirm, onClose }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (field && !text.trim()) return setError(field.required);
    setBusy(true);
    try {
      await onConfirm(text.trim());
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <Dialog
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Quay lại</Button>
          <Button kind={kind} disabled={busy} onClick={submit}>{busy ? "Đang xử lý..." : action}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>{children}</div>
        {field && <Field as="textarea" rows={3} label={field.label} placeholder={field.placeholder} value={text} error={error} onChange={(e) => { setText(e.target.value); setError(""); }} />}
        {!field && error && <p role="alert" className="text-[#b3261e]">{error}</p>}
      </div>
    </Dialog>
  );
}

// Lưới ảnh, bấm để xem lớn
export function Gallery({ urls = [], label }) {
  const [open, setOpen] = useState(null);
  if (!urls?.length) return <p className="text-[13px] text-admin-mute">Chưa có ảnh.</p>;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {urls.map((url, i) => (
          <button key={url} type="button" aria-label={`Xem lớn ${label} ${i + 1}`} onClick={() => setOpen(i)} className="aspect-[8/5] cursor-zoom-in overflow-hidden rounded-lg border border-admin-line">
            <Photo src={url} alt="" fallbackIcon="image" tone="bg-admin-bg text-admin-mute" className="size-full" />
          </button>
        ))}
      </div>
      {open !== null && (
        <Dialog wide title={`${label} ${open + 1} trong ${urls.length}`} onClose={() => setOpen(null)} footer={urls.length > 1 && <><Button onClick={() => setOpen((open + urls.length - 1) % urls.length)}>Ảnh trước</Button><Button onClick={() => setOpen((open + 1) % urls.length)}>Ảnh sau</Button></>}>
          <Photo key={urls[open]} src={urls[open]} alt={`${label} ${open + 1}`} fallbackIcon="image" tone="bg-admin-bg text-admin-mute" className="min-h-60 w-full rounded-lg object-contain!" />
        </Dialog>
      )}
    </>
  );
}
