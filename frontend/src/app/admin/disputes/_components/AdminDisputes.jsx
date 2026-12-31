"use client";

import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { CareLogs, ServiceLines, Timeline } from "../../_components/BookingParts";
import { byTime, dateTime, money, span, useNow } from "../../_components/format";
import { PAYOUT_STATUS } from "../../_components/labels";
import { Button, Card, ConfirmDialog, Empty, Facts, PageHeader, Status, Table, Tabs } from "../../_components/ui";

function Case({ payment, booking }) {
  const { resolveDispute } = useAdmin();
  const [winner, setWinner] = useState(null);
  const open = payment.payoutStatus === "DISPUTED";
  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Đơn {payment.bookingCode}</h2>
        <Status map={PAYOUT_STATUS} value={payment.payoutStatus} />
      </div>
      <section className="rounded-lg bg-admin-bg px-4 py-3.5">
        <h3 className="font-bold">Nội dung khiếu nại</h3>
        <p className="mt-1 whitespace-pre-line">{payment.disputeReason || "Khách chưa ghi nội dung."}</p>
        <p className="mt-1 text-[13px] text-admin-mute">Gửi lúc {dateTime(payment.disputedAt)}</p>
      </section>
      {!open && payment.disputeNote && <p><strong className="font-semibold">Kết luận:</strong> {payment.disputeNote}</p>}
      <div className="grid gap-6 2xl:grid-cols-2">
        {booking && (
          <section>
            <h3 className="mb-2 font-bold">Hai bên</h3>
            <Facts rows={[["Khách hàng", booking.customerName], ["ĐT khách", booking.customerPhone], ["Bảo mẫu", booking.sitterName], ["ĐT bảo mẫu", booking.sitterPhone]]} />
          </section>
        )}
        <section>
          <h3 className="mb-2 font-bold">Số tiền</h3>
          <Facts rows={[["Khách đã trả", money(payment.amount)], ["Phí sàn", money(payment.platformFee)], ["Bảo mẫu nhận", money(payment.sitterEarning)], ["Hoàn cho khách", money(payment.refundAmount)]]} />
        </section>
      </div>
      {booking && (
        <>
          <section><h3 className="mb-2 font-bold">Dịch vụ</h3><ServiceLines booking={booking} /></section>
          <section><h3 className="mb-2 font-bold">Diễn biến</h3><Timeline booking={booking} payment={payment} /></section>
          <section><h3 className="mb-2 font-bold">Nhật ký chăm sóc</h3><CareLogs booking={booking} /></section>
        </>
      )}
      {open && (
        <div className="flex flex-wrap gap-2.5 border-t border-admin-line pt-4">
          <Button onClick={() => setWinner("SITTER")}>Trả tiền cho bảo mẫu</Button>
          <Button onClick={() => setWinner("CUSTOMER")}>Hoàn tiền cho khách</Button>
        </div>
      )}
      {winner && (
        <ConfirmDialog
          title={winner === "SITTER" ? "Trả tiền cho bảo mẫu" : "Hoàn tiền cho khách"}
          action={winner === "SITTER" ? "Trả tiền cho bảo mẫu" : "Hoàn tiền cho khách"}
          field={{ label: "Kết luận phân xử", placeholder: "Ghi căn cứ của quyết định", required: "Hãy ghi căn cứ trước khi quyết định." }}
          onClose={() => setWinner(null)}
          onConfirm={(note) => resolveDispute(payment.id, winner, note)}
        >
          {winner === "SITTER" ? (
            <>Khoản <strong className="font-semibold">{money(payment.sitterEarning)}</strong> chuyển sang danh sách chờ chi trả cho bảo mẫu.</>
          ) : (
            <>Hệ thống tạo phiếu hoàn <strong className="font-semibold">{money(payment.amount)}</strong> cho khách. Bảo mẫu không nhận tiền của đơn này.</>
          )}
        </ConfirmDialog>
      )}
    </Card>
  );
}

export default function AdminDisputes() {
  const { payments, bookings, userName } = useAdmin();
  const now = useNow();
  const [tab, setTab] = useState("OPEN");
  const [picked, setPicked] = useState(null);

  const all = payments.filter((p) => p.payoutStatus === "DISPUTED" || p.disputedAt);
  const isOpen = (p) => p.payoutStatus === "DISPUTED";
  const rows = all.filter((p) => isOpen(p) === (tab === "OPEN")).sort(byTime("disputedAt", tab === "OPEN" ? 1 : -1));
  const current = rows.find((p) => p.id === picked) ?? rows[0];
  const bookingOf = (p) => bookings.find((b) => b.id === p.bookingId);

  return (
    <>
      <PageHeader title="Khiếu nại" note="Khách khiếu nại trong 3 ngày sau khi đơn hoàn thành, tiền được đóng băng đến khi phân xử" />
      <Tabs label="Tình trạng khiếu nại" value={tab} onChange={(id) => { setTab(id); setPicked(null); }} tabs={[{ id: "OPEN", label: "Chờ phân xử", count: all.filter(isOpen).length }, { id: "DONE", label: "Đã phân xử" }]} />
      {rows.length === 0 ? (
        <Card><Empty icon="alert" title={tab === "OPEN" ? "Không có khiếu nại đang chờ" : "Chưa có khiếu nại nào được phân xử"} /></Card>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[1fr_1.4fr]">
          <Card>
            <Table
              key={tab}
              caption="Danh sách khiếu nại"
              rows={rows}
              selected={current.id}
              onSelect={(p) => setPicked(p.id)}
              columns={[
                { label: "Đơn", cell: (p) => <><strong className="block font-semibold">{p.bookingCode}</strong><span className="text-[13px] text-admin-mute">{bookingOf(p)?.customerName ?? userName(p.payerId)}</span></> },
                { label: "Khách đã trả", right: true, cell: (p) => money(p.amount) },
                tab === "OPEN" ? { label: "Đã chờ", cell: (p) => span(now - new Date(p.disputedAt)) } : { label: "Kết quả", cell: (p) => (p.payoutStatus === "CANCELLED" ? "Hoàn khách" : "Trả bảo mẫu") },
              ]}
            />
          </Card>
          <Case key={current.id} payment={current} booking={bookingOf(current)} />
        </div>
      )}
    </>
  );
}
