"use client";

import { useRef } from "react";
import { date, dateTime, money, sum } from "./format";
import { REFUND_METHOD, REFUND_REASON } from "./labels";
import { Button, Dialog } from "./ui";

const esc = (value) => String(value ?? "–").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const CSS = `
  @page { size: A4; margin: 18mm; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px; color: #22242b; font: 14px/1.5 "Segoe UI", Arial, sans-serif; font-variant-numeric: tabular-nums; }
  @media print { body { padding: 0; } }
  header { display: flex; justify-content: space-between; gap: 24px; padding-bottom: 14px; border-bottom: 2px solid #22242b; }
  header p { margin: 0; }
  .brand { font-size: 18px; font-weight: 700; }
  .right { text-align: right; }
  h1 { margin: 24px 0 16px; font-size: 22px; }
  dl { display: grid; grid-template-columns: 160px 1fr; gap: 6px 12px; margin: 0 0 22px; }
  dt { color: #62666f; }
  dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 8px 6px; border-bottom: 1px solid #d6d6d1; text-align: left; }
  th { color: #62666f; font-size: 12px; }
  tr { break-inside: avoid; }
  .num { text-align: right; white-space: nowrap; }
  tfoot td { border-bottom: 0; font-size: 16px; font-weight: 700; }
`;

// invoice: { title, no, issuedAt, facts: [[nhãn, giá trị]], columns: [{ label, right? }], rows: [[ô]], totalLabel, total }
function toHtml({ title, no, issuedAt, facts, columns, rows, totalLabel, total }) {
  const cell = (tag, i, value) => `<${tag}${columns[i].right ? ' class="num"' : ""}>${esc(value)}</${tag}>`;
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(`${title} ${no}`)}</title><style>${CSS}</style></head><body>
    <header><p class="brand">PawMew</p><p class="right">Số: <strong>${esc(no)}</strong><br>Ngày: ${esc(date(issuedAt))}</p></header>
    <h1>${esc(title)}</h1>
    <dl>${facts.filter(([, value]) => value).map(([label, value]) => `<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`).join("")}</dl>
    <table><thead><tr>${columns.map((c, i) => cell("th", i, c.label)).join("")}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((value, i) => cell("td", i, value)).join("")}</tr>`).join("")}</tbody>
    <tfoot><tr><td colspan="${columns.length - 1}">${esc(totalLabel)}</td><td class="num">${esc(total)}</td></tr></tfoot></table>
  </body></html>`;
}

// Xem trước rồi in; muốn có file thì chọn "Lưu dưới dạng PDF" trong hộp thoại in của trình duyệt
export function InvoiceDialog({ invoice, onClose }) {
  const frame = useRef(null);
  return (
    <Dialog
      wide
      title={invoice.title}
      onClose={onClose}
      footer={<><Button onClick={onClose}>Đóng</Button><Button kind="primary" icon="download" onClick={() => frame.current.contentWindow.print()}>In hoặc lưu PDF</Button></>}
    >
      <iframe ref={frame} title={`Xem trước ${invoice.title} ${invoice.no}`} srcDoc={toHtml(invoice)} className="h-[60dvh] w-full rounded-lg border border-admin-line2 bg-white" />
    </Dialog>
  );
}

// items: mọi giao dịch PAID trong cùng một lần chuyển khoản cho bảo mẫu
export const payoutInvoice = ({ items, name, profile, paidBy }) => ({
  title: "Hóa đơn chi trả bảo mẫu",
  no: `CT-${items[0].payoutTransferRef}`,
  issuedAt: items[0].payoutPaidAt,
  facts: [
    ["Bảo mẫu", name],
    ["Ngân hàng", profile?.bankName],
    ["Số tài khoản", profile?.bankAccountNo],
    ["Chủ tài khoản", profile?.bankAccountHolder],
    ["Mã giao dịch", items[0].payoutTransferRef],
    ["Chuyển lúc", dateTime(items[0].payoutPaidAt)],
    ["Người chuyển", paidBy],
  ],
  columns: [{ label: "Mã đơn" }, { label: "Hoàn thành" }, { label: "Khách trả", right: true }, { label: "Phí sàn", right: true }, { label: "Bảo mẫu nhận", right: true }],
  rows: items.map((p) => [p.bookingCode, date(p.settledAt), money(p.amount), money(p.platformFee), money(p.sitterEarning)]),
  totalLabel: "Tổng đã chuyển",
  total: money(sum(items, "sitterEarning")),
});

export const refundInvoice = ({ refund, payment, customer, processedBy }) => ({
  title: "Hóa đơn hoàn tiền",
  no: `HT-${refund.transferRef}`,
  issuedAt: refund.completedAt,
  facts: [
    ["Khách hàng", customer],
    ["Nhận tiền tại", refund.refundBankInfo],
    ["Cách hoàn", REFUND_METHOD[refund.method]],
    ["Mã giao dịch", refund.transferRef],
    ["Hoàn lúc", dateTime(refund.completedAt)],
    ["Người xử lý", processedBy],
  ],
  columns: [{ label: "Mã đơn" }, { label: "Lý do" }, { label: "Khách đã trả", right: true }, { label: "Số tiền hoàn", right: true }],
  rows: [[refund.bookingCode, REFUND_REASON[refund.reason], payment ? money(payment.amount) : "–", money(refund.amount)]],
  totalLabel: "Tổng đã hoàn",
  total: money(refund.amount),
});
