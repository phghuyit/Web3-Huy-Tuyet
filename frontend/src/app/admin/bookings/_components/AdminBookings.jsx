"use client";

import { useState } from "react";
import { settlementOf, useAdmin } from "@/lib/admin";
import { LATE_CANCEL_REFUND_RATE } from "@/lib/orders";
import { CareLogs, ServiceLines, Timeline } from "../../_components/BookingParts";
import { LOCKED_REASON, statusOptions } from "../../_components/bookingStatus";
import { byTime, dateTime, matches, money, useNow } from "../../_components/format";
import { BOOKING_STATUS, CANCELLED_BY, PAYOUT_STATUS, REFUND_STATUS, SETTLEMENT } from "../../_components/labels";
import { Button, Card, ConfirmDialog, Dialog, Empty, Facts, Field, PageHeader, SearchBox, Status, Table, Tabs, TextButton } from "../../_components/ui";

const GROUPS = [
  { id: "ALL", label: "Tất cả", has: Object.keys(BOOKING_STATUS) },
  { id: "WAITING", label: "Chờ xử lý", has: ["PENDING_SITTER", "AWAITING_PAYMENT"] },
  { id: "CONFIRMED", label: "Đã xác nhận", has: ["CONFIRMED"] },
  { id: "IN_PROGRESS", label: "Đang chăm sóc", has: ["IN_PROGRESS"] },
  { id: "COMPLETED", label: "Hoàn thành", has: ["COMPLETED"] },
  { id: "CLOSED", label: "Đã đóng", has: ["REJECTED", "EXPIRED", "CANCELLED"] },
];
const CANCELLABLE = ["PENDING_SITTER", "AWAITING_PAYMENT", "CONFIRMED", "IN_PROGRESS"];

const EFFECT = {
  PENDING_SITTER: "Bảo mẫu có tối đa 24 giờ để phản hồi lại đơn này.",
  AWAITING_PAYMENT: "Ghi nhận bảo mẫu đã nhận đơn. Khách có tối đa 12 giờ để thanh toán.",
  REJECTED: "Ghi nhận bảo mẫu từ chối đơn. Đơn sẽ đóng lại.",
  CONFIRMED: "Đơn trở về bước chờ bảo mẫu bắt đầu chăm sóc.",
  IN_PROGRESS: "Ghi nhận bảo mẫu đang chăm sóc bé.",
};

function StatusDialog({ booking, options, payment, onClose }) {
  const { changeBookingStatus } = useAdmin();
  const [status, setStatus] = useState(options[0]);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const fee = Math.round((payment?.amount ?? 0) * 0.1);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!reason.trim()) return setError("Hãy nhập lý do đổi trạng thái.");
    setBusy(true);
    try {
      await changeBookingStatus(booking.id, status, reason.trim(), payment);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <Dialog title={`Sửa trạng thái đơn ${booking.bookingCode}`} onClose={onClose} footer={<><Button onClick={onClose}>Quay lại</Button><Button kind="primary" disabled={busy} onClick={submit}>{busy ? "Đang lưu..." : "Lưu trạng thái"}</Button></>}>
      <div className="space-y-4">
        <p className="flex items-center gap-2"><span className="text-admin-mute">Hiện tại</span><Status map={BOOKING_STATUS} value={booking.status} /></p>
        <Field as="select" label="Trạng thái mới" value={status} onChange={(e) => setStatus(e.target.value)}>
          {options.map((id) => <option key={id} value={id}>{BOOKING_STATUS[id][0]}</option>)}
        </Field>
        <p className="rounded-lg bg-[#e1ebfb] px-3.5 py-3 text-[#23509c]">
          {status === "COMPLETED" ? `Bảo mẫu nhận ${money(payment.amount - fee)}, phí sàn ${money(fee)}. Tiền được giữ 3 ngày trước khi chi trả.` : EFFECT[status]}
        </p>
        <Field as="textarea" rows={3} label="Lý do" placeholder="Ví dụ: ứng dụng của bảo mẫu bị lỗi, không bấm hoàn thành được" value={reason} error={error} onChange={(e) => { setReason(e.target.value); setError(""); }} />
      </div>
    </Dialog>
  );
}

function Detail({ booking, options, onClose, onCancel, onEdit, onSettle }) {
  const { payments, refunds } = useAdmin();
  const payment = payments.find((p) => p.bookingId === booking.id && p.status === "SUCCESS");
  const bookingRefunds = refunds.filter((r) => r.bookingId === booking.id); // có thể có thêm phiếu của giao dịch trả trùng
  return (
    <Dialog
      wide
      title={`Đơn ${booking.bookingCode}`}
      onClose={onClose}
      footer={
        <>
          {options.length === 0 && LOCKED_REASON[booking.status] && <p className="mr-auto self-center text-[13px] text-admin-mute">{LOCKED_REASON[booking.status]}</p>}
          {CANCELLABLE.includes(booking.status) && <Button kind="danger" onClick={onCancel}>Hủy đơn</Button>}
          {payment && !payment.settlementType && settlementOf(booking) && <Button kind="primary" onClick={onSettle}>{booking.status === "COMPLETED" ? "Quyết toán" : "Tạo phiếu hoàn tiền"}</Button>}
          {options.length > 0 && <Button kind="primary" icon="edit" onClick={onEdit}>Sửa trạng thái</Button>}
        </>
      }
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
  const { bookings, payments, cancelBooking, settlePayment, queries, setQuery } = useAdmin();
  const query = queries.bookings ?? "";
  const [tab, setTab] = useState("ALL");
  const now = useNow();
  const [view, setView] = useState(null); // { id, mode: "detail" | "cancel" | "status" | "settle", back: đóng thì quay về chi tiết }

  const group = GROUPS.find((g) => g.id === tab);
  const rows = bookings.filter((b) => group.has.includes(b.status) && matches(query, b.bookingCode, b.customerName, b.sitterName, b.customerPhone)).sort(byTime("createdAt", -1));
  const booking = bookings.find((b) => b.id === view?.id);
  const paid = booking && payments.find((p) => p.bookingId === booking.id && p.status === "SUCCESS");
  const closeAction = () => setView(view.back ? { id: view.id, mode: "detail" } : null);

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
          onSelect={(b) => setView({ id: b.id, mode: "detail" })}
          empty={<Empty icon="calendar" title={query ? "Không tìm thấy đơn phù hợp" : "Chưa có đơn đặt lịch"} />}
          columns={[
            { label: "Mã đơn", cell: (b) => <strong className="font-semibold">{b.bookingCode}</strong> },
            { label: "Khách hàng", cell: (b) => b.customerName },
            { label: "Bảo mẫu", cell: (b) => b.sitterName },
            { label: "Bắt đầu", cell: (b) => dateTime(b.serviceStartAt) },
            { label: "Tổng tiền", right: true, cell: (b) => money(b.totalAmount) },
            { label: "Trạng thái", cell: (b) => <Status map={BOOKING_STATUS} value={b.status} /> },
            {
              label: "Thao tác",
              cell: (b) => statusOptions(b, payments, now).length > 0 && <TextButton aria-label={`Sửa trạng thái đơn ${b.bookingCode}`} onClick={(e) => { e.stopPropagation(); setView({ id: b.id, mode: "status" }); }}>Sửa trạng thái</TextButton>,
            },
          ]}
        />
      </Card>
      {view?.mode === "detail" && <Detail booking={booking} options={statusOptions(booking, payments, now)} onClose={() => setView(null)} onCancel={() => setView({ ...view, mode: "cancel", back: true })} onEdit={() => setView({ ...view, mode: "status", back: true })} onSettle={() => setView({ ...view, mode: "settle", back: true })} />}
      {view?.mode === "status" && <StatusDialog booking={booking} options={statusOptions(booking, payments, now)} payment={paid} onClose={closeAction} />}
      {view?.mode === "cancel" && (
        <ConfirmDialog
          title={`Hủy đơn ${booking.bookingCode}`}
          action="Hủy đơn"
          kind="danger"
          field={{ label: "Lý do hủy", placeholder: "Khách và bảo mẫu sẽ đọc được lý do này", required: "Hãy nhập lý do hủy đơn." }}
          onClose={closeAction}
          onConfirm={(reason) => cancelBooking(booking.id, reason, paid)}
        >
          {paid ? <>Khách đã thanh toán. Hệ thống sẽ tạo phiếu hoàn 100%, tức <strong className="font-semibold">{money(paid.amount)}</strong>, và không chi trả cho bảo mẫu.</> : "Khách chưa thanh toán nên không phát sinh hoàn tiền."} Đơn đã hủy không mở lại được.
        </ConfirmDialog>
      )}
      {view?.mode === "settle" && (
        <ConfirmDialog title={`Quyết toán đơn ${booking.bookingCode}`} action="Quyết toán" onClose={closeAction} onConfirm={() => settlePayment(paid.id, settlementOf(booking))}>
          {SETTLEMENT[settlementOf(booking)]}. {booking.status === "COMPLETED" ? "Phí sàn 10%, phần còn lại của bảo mẫu được giữ 3 ngày trước khi chi trả." : <>Hệ thống tạo phiếu hoàn <strong className="font-semibold">{money(settlementOf(booking) === "CUSTOMER_CANCEL_LATE" ? Math.round(paid.amount * LATE_CANCEL_REFUND_RATE) : paid.amount)}</strong> cho khách và không chi trả cho bảo mẫu.</>}
        </ConfirmDialog>
      )}
    </>
  );
}
