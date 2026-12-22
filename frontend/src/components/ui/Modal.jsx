"use client";

import { useEffect } from "react";

// Hộp thoại dùng chung: nền tối, nút ✕ ở góc ngoài, Esc / bấm nền để đóng, thân cuộn riêng.
export default function Modal({ title, titleId = "modal-title", tone = "bg-lilac", size = "max-w-lg", onClose, children, footer }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return (
    <div className="modal-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[#2a2338]/40 backdrop-blur-[3px] p-3 sm:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`modal-pop relative flex max-h-[calc(100dvh-1.5rem)] min-h-0 w-full ${size} flex-col sm:max-h-[calc(100dvh-3rem)]`}>
        <button type="button" aria-label="Đóng" onClick={onClose} className="absolute -top-3 -right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full border-2 border-cocoa bg-white text-lg font-extrabold shadow-soft transition-transform hover:scale-110">
          ✕
        </button>
        <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border-2 border-cocoa bg-white shadow-soft">
          <div className={`${tone} shrink-0 border-b-2 border-cocoa px-6 py-5`}>
            <h2 id={titleId} className="text-2xl font-extrabold">{title}</h2>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">{children}</div>
          {footer && <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t-2 border-cocoa/15 px-6 py-4">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
