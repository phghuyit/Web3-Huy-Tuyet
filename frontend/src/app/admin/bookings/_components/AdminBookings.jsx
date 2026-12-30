"use client";

import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { CareLogs, ServiceLines, Timeline } from "../../_components/BookingParts";
import { byTime, dateTime, matches, money } from "../../_components/format";
import { BOOKING_STATUS, CANCELLED_BY, PAYOUT_STATUS, REFUND_STATUS } from "../../_components/labels";
import { Button, Card, ConfirmDialog, Dialog, Empty, Facts, PageHeader, SearchBox, Status, Table, Tabs } from "../../_components/ui";

const GROUPS = [
  { id: "ALL", label: "Tất cả", has: Object.keys(BOOKING_STATUS) },
  { id: "WAITING", label: "Chờ xử lý", has: ["PENDING_SITTER", "AWAITING_PAYMENT"] },
  { id: "CONFIRMED", label: "Đã xác nhận", has: ["CONFIRMED"] },
  { id: "IN_PROGRESS", label: "Đang chăm sóc", has: ["IN_PROGRESS"] },
  { id: "COMPLETED", label: "Hoàn thành", has: ["COMPLETED"] },
  { id: "CLOSED", label: "Đã đóng", has: ["REJECTED", "EXPIRED", "CANCELLED"] },
];
const CANCELLABLE = ["PENDING_SITTER", "AWAITING_PAYMENT", "CONFIRMED", "IN_PROGRESS"];

function Detail({ booking, onClose, onCancel }) {
  const { payments, refunds } = useAdmin();
  const payment = payments.find((p) => p.bookingId === booking.id && p.status === "SUCCESS");
  const bookingRefunds = refunds.filter((r) => r.bookingId === booking.id); // có thể có thêm phiếu của giao dịch trả trùng
  return (
    <Dialog
      wide
      title={`Đơn ${booking.bookingCode}`}
      onClose={onClose}
      footer={CANCELLABLE.includes(booking.status) && <Button kind="danger" onClick={onCancel}>Hủy đơn</Button>}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Status map={BOOKING_STATUS} value={booking.status} />
          {payment && payment.payoutStatus !== "NONE" && <Status map={PAYOUT_STATUS} value={payment.payoutStatus} />}
          {bookingRefunds.map((r) => <span key={r.id} className="flex items-center gap-1.5"><Status map={REFUND_STATUS} value={r.status} />{money(r.amount)}</span>)}
        </div>
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <Facts rows={[["Khách hàng", booking.customerName], ["ĐT khách", booking.customerPhone], ["Bảo mẫu", booking.sitterName], ["ĐT bảo mẫu", booking.sitterPhone]]} />
          <Facts rows={[["Bắt đầu", dateTime(booking.serviceStartAt)], ["Kết thúc", dateTime(booking.serviceEndAt)], ["Số thú cưng", booking.petCount], ["Tổng tiền", money(booking.totalAmount)]]} />
        </div>
        {/* Hạn của bước hiện tại */}
        {booking.status === "PENDING_SITTER" && <p className="rounded-lg bg-[#fdefd3] px-3.5 py-3 text-[#6f3d00]">Bảo mẫu cần phản hồi trước {dateTime(booking.sitterResponseDeadline)}.</p>}
        {booking.status === "AWAITING_PAYMENT" && <p className="rounded-lg bg-[#eee4f9] px-3.5 py-3 text-[#572a85]">Khách cần thanh toán trước {dateTime(booking.paymentExpiresAt)}.</p>}
        {booking.status === "CONFIRMED" && <p className="rounded-lg bg-[#e1ebfb] px-3.5 py-3 text-[#23509c]">Khách được hủy miễn phí đến {dateTime(booking.freeCancelUntil)}.</p>}
        {booking.status === "CANCELLED" && (
          <p className="rounded-lg bg-[#fce4e2] px-3.5 py-3 text-[#8c2019]">
            {CANCELLED_BY[booking.cancelledBy] ?? "Đã"} hủy đơn{booking.isLateCancellation ? " sát giờ" : ""}. Lý do: {booking.cancelReason || "không ghi"}
          </p>
        )}
        {booking.customerNote && <p><strong className="font-semibold">Ghi chú của khách:</strong> {booking.customerNote}</p>}
        <section><h3 className="mb-2 font-bold">Dịch vụ</h3><ServiceLines booking={booking} /></section>
        <section><h3 className="mb-2 font-bold">Diễn biến</h3><Timeline booking={booking} payment={payment} /></section>
        {["IN_PROGRESS", "COMPLETED"].includes(booking.status) && <section><h3 className="mb-2 font-bold">Nhật ký chăm sóc</h3><CareLogs booking={booking} /></section>}
      </div>
    </Dialog>
  );
}

export default function AdminBookings() {
  const { bookings, payments, cancelBooking, queries, setQuery } = useAdmin();
  const query = queries.bookings ?? "";
  const [tab, setTab] = useState("ALL");
  const [openId, setOpenId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const group = GROUPS.find((g) => g.id === tab);
  const rows = bookings.filter((b) => group.has.includes(b.status) && matches(query, b.bookingCode, b.customerName, b.sitterName, b.customerPhone)).sort(byTime("createdAt", -1));
  const booking = bookings.find((b) => b.id === openId);
  const paid = booking && payments.find((p) => p.bookingId === booking.id && p.status === "SUCCESS");

  return (
    <>
      <PageHeader title="Đơn đặt lịch" note={`${bookings.length} đơn`}>
        <SearchBox value={query} onChange={(value) => setQuery("bookings", value)} placeholder="Tìm mã đơn, khách, bảo mẫu" />
      </PageHeader>
      <Tabs label="Trạng thái đơn" value={tab} onChange={setTab} tabs={GROUPS.map((g) => ({ ...g, count: g.id === "ALL" ? 0 : bookings.filter((b) => g.has.includes(b.status)).length }))} />
      <Card>
        <Table
          key={`${tab}-${query}`}
          caption="Danh sách đơn đặt lịch"
          rows={rows}
          onSelect={(b) => setOpenId(b.id)}
          empty={<Empty icon="calendar" title={query ? "Không tìm thấy đơn phù hợp" : "Chưa có đơn đặt lịch"} />}
          columns={[
            { label: "Mã đơn", cell: (b) => <strong className="font-semibold">{b.bookingCode}</strong> },
            { label: "Khách hàng", cell: (b) => b.customerName },
            { label: "Bảo mẫu", cell: (b) => b.sitterName },
            { label: "Bắt đầu", cell: (b) => dateTime(b.serviceStartAt) },
            { label: "Tổng tiền", right: true, cell: (b) => money(b.totalAmount) },
            { label: "Trạng thái", cell: (b) => <Status map={BOOKING_STATUS} value={b.status} /> },
          ]}
        />
      </Card>
      {booking && !cancelling && <Detail booking={booking} onClose={() => setOpenId(null)} onCancel={() => setCancelling(true)} />}
      {booking && cancelling && (
        <ConfirmDialog
          title={`Hủy đơn ${booking.bookingCode}`}
          action="Hủy đơn"
          kind="danger"
          field={{ label: "Lý do hủy", placeholder: "Khách và bảo mẫu sẽ đọc được lý do này", required: "Hãy nhập lý do hủy đơn." }}
          onClose={() => setCancelling(false)}
          onConfirm={(reason) => cancelBooking(booking.id, reason)}
        >
          {paid ? <>Khách đã thanh toán. Hệ thống sẽ tạo phiếu hoàn 100%, tức <strong className="font-semibold">{money(paid.amount)}</strong>, và không chi trả cho bảo mẫu.</> : "Khách chưa thanh toán nên không phát sinh hoàn tiền."} Đơn đã hủy không mở lại được.
        </ConfirmDialog>
      )}
    </>
  );
}
