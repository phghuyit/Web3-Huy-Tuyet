"use client";

import { useRef, useState } from "react";
import Icon from "./Icon";

const toText = (iso) => (iso ? iso.split("-").reverse().join("/") : "");

// "1/3/2027", "01-03-2027" hoặc "01032027" -> "2027-03-01"; sai hoặc chưa đủ thì trả ""
function toIso(text) {
  const parts = text.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/) ?? text.trim().match(/^(\d{2})(\d{2})(\d{4})$/);
  if (!parts) return "";
  const [, day, month, year] = parts.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "";
  return date.toISOString().slice(0, 10);
}

// Ô ngày luôn hiện ngày/tháng/năm (input date của trình duyệt hiện theo ngôn ngữ máy).
// value và onChange vẫn dùng "yyyy-mm-dd" như input date thường.
export default function DateInput({ value, onChange, min, max, disabled, name, className = "", ...props }) {
  const picker = useRef(null);
  const [draft, setDraft] = useState(null); // chữ đang gõ dở, null = hiện theo value
  const [invalid, setInvalid] = useState(false);
  const emit = (iso) => iso !== value && onChange?.({ target: { name, value: iso } });

  const type = (event) => {
    let text = event.target.value.replace(/[^\d/.-]/g, "").replace(/\/{2,}/g, "/").slice(0, 10);
    // Tự thêm dấu / khi đang gõ tới, không thêm khi đang xóa
    if (text.length > (draft ?? toText(value)).length && /^\d{2}(\/\d{2})?$/.test(text)) text += "/";
    setDraft(text);
    setInvalid(false);
    emit(toIso(text));
  };

  return (
    <>
      <div className="relative">
        <input
          {...props}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="ngày/tháng/năm"
          name={name}
          disabled={disabled}
          value={draft ?? toText(value)}
          onChange={type}
          onBlur={() => (!draft || toIso(draft) ? setDraft(null) : setInvalid(true))}
          className={`${className} pr-12`}
        />
        <input
          ref={picker}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          disabled={disabled}
          min={min}
          max={max}
          value={value ?? ""}
          onChange={(event) => {
            setDraft(null);
            setInvalid(false);
            emit(event.target.value);
          }}
          className="pointer-events-none absolute right-2 bottom-0 h-full w-8 opacity-0"
        />
        <button
          type="button"
          aria-label="Mở lịch chọn ngày"
          disabled={disabled}
          onClick={() => picker.current?.showPicker?.()}
          className="absolute inset-y-0 right-1.5 my-auto grid size-9 cursor-pointer place-items-center rounded-full hover:bg-lilac"
        >
          <Icon name="calendar" className="size-5" />
        </button>
      </div>
      {invalid && <p role="alert" className="mt-1.5 pl-1 text-sm font-bold text-alert">Ngày chưa đúng, nhập theo ngày/tháng/năm.</p>}
    </>
  );
}
