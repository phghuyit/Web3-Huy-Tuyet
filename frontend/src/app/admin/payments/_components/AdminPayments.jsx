"use client";

import Link from "next/link";
import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { byTime, dateTime, matches, money } from "../../_components/format";
import { PAYMENT_STATUS, PAYOUT_STATUS, REFUND_STATUS, SETTLEMENT } from "../../_components/labels";
import { Card, Dialog, Empty, Facts, PageHeader, SearchBox, Status, Table, Tabs } from "../../_components/ui";

const TABS = [{ id: "ALL", label: "Tất cả" }, ...Object.entries(PAYMENT_STATUS).map(([id, [label]]) => ({ id, label }))];

export default function AdminPayments() {
  const { payments, bookings, refunds, adminName, userName } = useAdmin();
  const [tab, setTab] = useState("ALL");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const customerOf = (p) => bookings.find((b) => b.id === p.bookingId)?.customerName ?? userName(p.payerId);
  const rows = payments
    .filter((p) => (tab === "ALL" || p.status === tab) && matches(query, p.bookingCode, p.vnpTxnRef, p.vnpTransactionNo, customerOf(p)))
    .sort(byTime("createdAt", -1));
  const payment = payments.find((p) => p.id === openId);
  const refund = payment && refunds.find((r) => r.paymentTransactionId === payment.id);

  return (
    <>
      <PageHeader title="Giao dịch VNPay" note="Mỗi lần khách bấm thanh toán là một giao dịch, link có hạn 15 phút">
        <SearchBox value={query} onChange={setQuery} placeholder="Tìm mã đơn, mã VNPay, khách" />
      </PageHeader>
      <Tabs label="Trạng thái giao dịch" value={tab} onChange={setTab} tabs={TABS.map((t) => ({ ...t, count: ["DUPLICATE", "ORPHANED"].includes(t.id) ? payments.filter((p) => p.status === t.id).length : 0 }))} />
      <Card>
        <Table
          key={`${tab}-${query}`}
          caption="Giao dịch VNPay"
          rows={rows}
          onSelect={(p) => setOpenId(p.id)}
          empty={<Empty icon="swap" title={query ? "Không tìm thấy giao dịch phù hợp" : "Chưa có giao dịch"} />}
          columns={[
            { label: "Mã đơn", cell: (p) => <strong className="font-semibold">{p.bookingCode}</strong> },
            { label: "Mã tham chiếu", cell: (p) => p.vnpTxnRef },
            { label: "Khách hàng", cell: (p) => customerOf(p) ?? "–" },
            { label: "Tạo lúc", cell: (p) => dateTime(p.createdAt) },
            { label: "Số tiền", right: true, cell: (p) => money(p.amount) },
            { label: "Kết quả", cell: (p) => <Status map={PAYMENT_STATUS} value={p.status} /> },
            { label: "Chi trả", cell: (p) => (p.payoutStatus && p.payoutStatus !== "NONE" ? <Status map={PAYOUT_STATUS} value={p.payoutStatus} /> : "–") },
          ]}
        />
      </Card>
      {payment && (
        <Dialog wide title={`Giao dịch của đơn ${payment.bookingCode}`} onClose={() => setOpenId(null)}>
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <strong className="text-2xl font-bold">{money(payment.amount)}</strong>
              <Status map={PAYMENT_STATUS} value={payment.status} />
            </div>
            <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              <section>
                <h3 className="mb-2 font-bold">VNPay</h3>
                <Facts
                  rows={[
                    ["Mã tham chiếu", payment.vnpTxnRef],
                    ["Mã giao dịch", payment.vnpTransactionNo],
                    ["Mã kết quả", payment.vnpResponseCode],
                    ["Ngân hàng", payment.vnpBankCode],
                    ["Tạo lúc", dateTime(payment.createdAt)],
                    ["Link hết hạn", dateTime(payment.linkExpiresAt)],
                    ["Thu tiền lúc", payment.paidAt && dateTime(payment.paidAt)],
                  ]}
                />
              </section>
              <section>
                <h3 className="mb-2 font-bold">Quyết toán</h3>
                {payment.settlementType ? (
                  <Facts
                    rows={[
                      ["Lý do", SETTLEMENT[payment.settlementType]],
                      ["Hoàn cho khách", money(payment.refundAmount)],
                      ["Phí sàn", money(payment.platformFee)],
                      ["Bảo mẫu nhận", money(payment.sitterEarning)],
                      ["Tiền phạt", payment.sitterPenaltyAmount > 0 && money(payment.sitterPenaltyAmount)],
                      ["Chi trả", <Status key="payout" map={PAYOUT_STATUS} value={payment.payoutStatus} />],
                      ["Hết hạn giữ", payment.payoutAvailableAt && dateTime(payment.payoutAvailableAt)],
                      ["Mã chuyển khoản", payment.payoutTransferRef],
                      ["Người chi trả", adminName(payment.payoutPaidByAdminId)],
                    ].filter(([, value]) => value !== false)}
                  />
                ) : (
                  <p className="text-admin-mute">Giao dịch chưa quyết toán.</p>
                )}
              </section>
            </div>
            {refund && (
              <p className="flex flex-wrap items-center gap-2 rounded-lg bg-admin-bg px-3.5 py-3">
                Phiếu hoàn tiền {money(refund.amount)} <Status map={REFUND_STATUS} value={refund.status} />
                <Link href="/admin/refunds" className="font-semibold text-admin-accent hover:underline">Mở trang Hoàn tiền</Link>
              </p>
            )}
            {payment.rawIpn && (
              <details>
                <summary className="min-h-9 cursor-pointer font-semibold">Dữ liệu gốc từ VNPay</summary>
                <pre className="mt-2 overflow-x-auto rounded-lg bg-admin-bg p-3 text-xs">{payment.rawIpn}</pre>
              </details>
            )}
          </div>
        </Dialog>
      )}
    </>
  );
}
