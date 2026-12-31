"use client";

import { useEffect, useRef, useState } from "react";

// Nút mở bảng nhỏ, đóng khi bấm ra ngoài hoặc Esc
export default function Popover({ label, button, className, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e) => !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={`cursor-pointer ${className}`}>{button}</button>
      {open && <div className="absolute top-full right-0 z-30 mt-2 rounded-xl border border-admin-line2 bg-white p-2 shadow-lg">{children(() => setOpen(false))}</div>}
    </div>
  );
}
