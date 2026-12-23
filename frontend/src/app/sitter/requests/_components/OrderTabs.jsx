"use client";

import { useRef } from "react";
import { ORDER_TABS } from "../../_components/orderShared";

// Tab trạng thái. Mũi tên trái / phải để chuyển tab bằng bàn phím. Điện thoại: cuộn ngang.
export default function OrderTabs({ active, counts, onChange }) {
  const refs = useRef({});

  const onKeyDown = (event, index) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = ORDER_TABS[(index + step + ORDER_TABS.length) % ORDER_TABS.length];
    onChange(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div role="tablist" aria-label="Lọc theo trạng thái đơn" className="-mx-4 [scrollbar-width:none] flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {ORDER_TABS.map((tab, index) => {
        const selected = tab.id === active;
        const count = counts[tab.id] ?? 0;
        return (
          <button
            key={tab.id}
            ref={(node) => (refs.current[tab.id] = node)}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={selected}
            aria-controls="orders-panel"
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-extrabold whitespace-nowrap transition ${
              selected ? "bg-lilac text-grape shadow-soft" : "bg-white text-cocoa/85 shadow-soft hover:bg-lilac/40 hover:text-grape"
            }`}
          >
            {tab.label}
            <span
              className={`grid min-w-6 place-items-center rounded-full px-1.5 text-xs leading-6 ${
                tab.id === "PENDING" && count > 0 ? "bg-alert text-white" : selected ? "bg-white text-grape" : "bg-cream text-cocoa/80"
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
