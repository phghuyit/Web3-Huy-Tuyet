"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { fmtDate } from "../../_components/format";
import { EmptyMascot, FilterPills, SectionTitle, SURFACE } from "../../_components/ui";

export const PAYOUT_STATUS = {
  PENDING: { label: "Chờ thanh toán", icon: "clock", chip: "bg-peach text-[#8a4a2b]" },
  PROCESSING: { label: "Đang xử lý", icon: "swap", chip: "bg-lilac text-grape" },
  PAID: { label: "Đã thanh toán", icon: "check", chip: "bg-mint text-[#2f5d27]" },
  REFUNDED: { label: "Đã hoàn tiền", icon: "back", chip: "bg-[#ece6e1] text-cocoa" },
};

function PayoutBadge({ status }) {
  const info = PAYOUT_STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap ${info.chip}`}>
      <Icon name={info.icon} className="size-3.5" />
      {info.label}
    </span>
  );
}

// Các khoản thanh toán theo đơn: tổng đơn, phí nền tảng, thực nhận, trạng thái
export default function PayoutList({ payouts, feeRate }) {
  const [filter, setFilter] = useState("ALL");
  const options = [{ id: "ALL", label: "Tất cả", count: payouts.length }, ...Object.entries(PAYOUT_STATUS).map(([id, info]) => ({ id, label: info.label, count: payouts.filter((item) => item.status === id).length }))];
  const shown = payouts.filter((item) => filter === "ALL" || item.status === filter);
  const feeLabel = `Phí nền tảng (${Math.round(feeRate * 100)}%)`;

  return (
    <section aria-labelledby="payout-title" className={SURFACE}>
      <SectionTitle id="payout-title" icon="wallet" tone="bg-peach" title="Trạng thái thanh toán" subtitle="Tiền của từng đơn đã hoàn thành" />
      <FilterPills name="payout-filter" label="Lọc theo trạng thái thanh toán" value={filter} onChange={setFilter} options={options} />

      {shown.length === 0 ? (
        <EmptyMascot compact title="Không có khoản nào">Chưa có khoản thanh toán ở mục này.</EmptyMascot>
      ) : (
        <>
          {/* Máy tính: bảng */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-cocoa/75">
                  <th scope="col" className="px-3 py-2 font-extrabold">Đơn</th>
                  <th scope="col" className="px-3 py-2 font-extrabold">Hoàn thành</th>
                  <th scope="col" className="px-3 py-2 text-right font-extrabold">Tổng đơn</th>
                  <th scope="col" className="px-3 py-2 text-right font-extrabold">{feeLabel}</th>
                  <th scope="col" className="px-3 py-2 text-right font-extrabold">Thực nhận</th>
                  <th scope="col" className="px-3 py-2 font-extrabold">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((item) => (
                  <tr key={item.orderId} className="border-t border-cocoa/10">
                    <td className="px-3 py-3">
                      <p className="font-extrabold">{SERVICE_LABELS[item.service]} · Bé {item.petName}</p>
                      <p className="text-xs text-cocoa/75">{item.orderId}</p>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">{fmtDate(item.completedAt)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{formatVnd(item.total)}</td>
                    <td className="px-3 py-3 text-right text-cocoa/80 tabular-nums">−{formatVnd(item.fee)}</td>
                    <td className="px-3 py-3 text-right font-extrabold tabular-nums">{formatVnd(item.net)}</td>
                    <td className="px-3 py-3"><PayoutBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Điện thoại: thẻ */}
          <ul className="mt-4 space-y-3 md:hidden">
            {shown.map((item) => (
              <li key={item.orderId} className="rounded-[20px] bg-cream/70 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-extrabold">{SERVICE_LABELS[item.service]} · Bé {item.petName}</p>
                    <p className="text-xs text-cocoa/75">{item.orderId} · xong {fmtDate(item.completedAt)}</p>
                  </div>
                  <PayoutBadge status={item.status} />
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div><dt className="text-cocoa/75">Tổng đơn</dt><dd className="font-bold tabular-nums">{formatVnd(item.total)}</dd></div>
                  <div><dt className="text-cocoa/75">Phí</dt><dd className="font-bold tabular-nums">−{formatVnd(item.fee)}</dd></div>
                  <div><dt className="text-cocoa/75">Thực nhận</dt><dd className="font-extrabold tabular-nums">{formatVnd(item.net)}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-3 text-xs text-cocoa/75">Phí nền tảng là số mẫu, chờ xác nhận chính sách phí. Đơn hoàn tiền không tính vào thu nhập.</p>
    </section>
  );
}
