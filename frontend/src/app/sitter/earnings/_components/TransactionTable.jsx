"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { fmtClock, fmtDate } from "../../_components/format";
import { btn } from "../../_components/overview/shared";
import { EmptyMascot, normalize, SearchInput, SectionTitle, SURFACE } from "../../_components/ui";

const TX_STATUS = {
  SUCCESS: { label: "Thành công", chip: "bg-mint text-[#2f5d27]" },
  PENDING: { label: "Đang xử lý", chip: "bg-lilac text-grape" },
  FAILED: { label: "Thất bại", chip: "bg-[#fde4e1] text-alert" },
};

const RANGES = [
  { id: "ALL", label: "Mọi thời gian" },
  { id: "7", label: "7 ngày qua" },
  { id: "30", label: "30 ngày qua" },
  { id: "90", label: "90 ngày qua" },
];
const PAGE_SIZE = 8;

// Xuất các dòng đang lọc ra file CSV (làm ở trình duyệt, chưa có API xuất file)
export function downloadCsv(rows) {
  const escape = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const lines = [["Mã giao dịch", "Ngày", "Giờ", "Nội dung", "Số tiền (VNĐ)", "Trạng thái"], ...rows.map((tx) => [tx.id, fmtDate(tx.at), fmtClock(tx.at), tx.description, tx.amount, TX_STATUS[tx.status].label])];
  // BOM để Excel đọc đúng tiếng Việt
  const blob = new Blob(["\uFEFF" + lines.map((line) => line.map(escape).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pawmew-lich-su-thu-nhap-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// Lịch sử giao dịch: tìm kiếm, lọc thời gian, phân trang, xuất CSV
export default function TransactionTable({ transactions, now }) {
  const [query, setQuery] = useState("");
  const [range, setRange] = useState("ALL");
  const [page, setPage] = useState(1);

  const q = normalize(query.trim());
  const filtered = transactions.filter((tx) => {
    if (range !== "ALL" && now - new Date(tx.at).getTime() > Number(range) * 24 * 60 * 60 * 1000) return false;
    return !q || normalize(`${tx.id} ${tx.description}`).includes(q);
  });
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <section aria-labelledby="tx-title" className={SURFACE}>
      <SectionTitle
        id="tx-title"
        icon="swap"
        tone="bg-lilac"
        title="Lịch sử giao dịch"
        subtitle={`${filtered.length} giao dịch`}
        action={
          <button type="button" onClick={() => downloadCsv(filtered)} disabled={!filtered.length} className={btn("outline")}>
            <Icon name="download" className="size-4" />
            Xuất CSV
          </button>
        }
      />
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <SearchInput value={query} onChange={change(setQuery)} placeholder="Tìm mã giao dịch hoặc nội dung" label="Tìm giao dịch" />
        <label className="block">
          <span className="sr-only">Khoảng thời gian</span>
          <select value={range} onChange={(event) => change(setRange)(event.target.value)} className="h-11 w-full cursor-pointer rounded-full bg-cream px-4 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-grape">
            {RANGES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <EmptyMascot compact title="Không tìm thấy giao dịch">Thử đổi từ khóa hoặc khoảng thời gian.</EmptyMascot>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <caption className="sr-only">Lịch sử giao dịch, trang {current}/{pages}</caption>
            <thead>
              <tr className="text-left text-xs text-cocoa/75">
                <th scope="col" className="px-3 py-2 font-extrabold">Mã giao dịch</th>
                <th scope="col" className="px-3 py-2 font-extrabold">Ngày</th>
                <th scope="col" className="px-3 py-2 font-extrabold">Nội dung</th>
                <th scope="col" className="px-3 py-2 text-right font-extrabold">Số tiền</th>
                <th scope="col" className="px-3 py-2 font-extrabold">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((tx) => (
                <tr key={tx.id} className="border-t border-cocoa/10">
                  <td className="px-3 py-3 font-bold whitespace-nowrap">{tx.id}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {fmtDate(tx.at)} <span className="text-cocoa/70">{fmtClock(tx.at)}</span>
                  </td>
                  <td className="px-3 py-3">{tx.description}</td>
                  <td className={`px-3 py-3 text-right font-extrabold whitespace-nowrap tabular-nums ${tx.amount < 0 ? "text-alert" : "text-[#2f5d27]"}`}>
                    {tx.amount < 0 ? "−" : "+"}
                    {formatVnd(Math.abs(tx.amount))}
                  </td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap ${TX_STATUS[tx.status].chip}`}>{TX_STATUS[tx.status].label}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Phân trang giao dịch" className="mt-4 flex items-center justify-between gap-3">
          <button type="button" onClick={() => setPage(current - 1)} disabled={current <= 1} className={btn("outline")}>
            <Icon name="back" className="size-4" />
            <span className="hidden sm:inline">Trước</span>
          </button>
          <p className="text-sm font-bold" aria-live="polite">
            Trang {current}/{pages}
          </p>
          <button type="button" onClick={() => setPage(current + 1)} disabled={current >= pages} className={btn("outline")}>
            <span className="hidden sm:inline">Sau</span>
            <Icon name="arrow" className="size-4" />
          </button>
        </nav>
      )}
    </section>
  );
}
