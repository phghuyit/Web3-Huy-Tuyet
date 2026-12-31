"use client";

import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { byTime, dateTime, matches, money, span, sum, useNow } from "../../_components/format";
import { InvoiceDialog, refundInvoice } from "../../_components/Invoice";
import { REFUND_METHOD, REFUND_REASON, REFUND_STATUS } from "../../_components/labels";
import { Button, Card, ConfirmDialog, Dialog, Empty, Facts, Field, PageHeader, SearchBox, Status, Table, Tabs } from "../../_components/ui";

// FAILED -> PENDING sau khi đối soát lại thông tin nhận tiền
function ReopenDialog({ refund, onClose }) {
  const { reopenRefund } = useAdmin();
  const [info, setInfo] = useState(refund.refundBankInfo ?? "");
  const [error, setError] = useState("");
  const submit = async () => {
    if (!info.trim()) return setError("Hãy nhập thông tin nhận tiền của khách.");
    try {
      await reopenRefund(refund.id, info.trim());
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <Dialog title="Đối soát lại phiếu hoàn" onClose={onClose} footer={<><Button onClick={onClose}>Quay lại</Button><Button kind="primary" onClick={submit}>Đưa về chờ hoàn tiền</Button></>}>
      <Field label="Thông tin nhận tiền" maxLength={255} placeholder="Ngân hàng, số tài khoản, chủ tài khoản" hint="Kiểm tra lại với khách trước khi lưu." error={error} value={info} onChange={(e) => { setInfo(e.target.value); setError(""); }} />
    </Dialog>
  );
}

function Panel({ refund, customer, onCompleted }) {
  const { completeRefund, failRefund, adminName, payments } = useAdmin();
  const [method, setMethod] = useState(refund.method);
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);
  const submit = (e) => {
    e.preventDefault();
    if (!ref.trim()) return setError("Hãy nhập mã giao dịch hoàn tiền.");
    setDialog("complete");
  };
  // Chuyển khoản tay thì phải biết tài khoản của khách; hoàn qua VNPay thì không cần
  const noBank = method === "BANK_TRANSFER" && !refund.refundBankInfo;
  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Đơn {refund.bookingCode}</h2>
        <Status map={REFUND_STATUS} value={refund.status} />
      </div>
      <p><span className="block text-[13px] text-admin-mute">{refund.status === "COMPLETED" ? "Đã hoàn" : "Cần hoàn"}</span><strong className="text-3xl font-bold">{money(refund.amount)}</strong></p>
      <Facts
        rows={[
          ["Khách hàng", customer],
          ["Lý do", REFUND_REASON[refund.reason]],
          ["Yêu cầu lúc", dateTime(refund.requestedAt)],
          ["Nhận tiền tại", refund.refundBankInfo || "Khách chưa cung cấp"],
          ["Cách hoàn", refund.status === "COMPLETED" && REFUND_METHOD[refund.method]],
          ["Mã giao dịch", refund.transferRef],
          ["Hoàn lúc", refund.completedAt && dateTime(refund.completedAt)],
          ["Người xử lý", adminName(refund.processedByAdminId)],
        ].filter(([, value]) => value !== false)}
      />
      {refund.status === "COMPLETED" && <Button kind="primary" icon="download" className="w-full" onClick={() => setDialog("invoice")}>Xuất hóa đơn</Button>}
      {refund.status === "FAILED" && (
        <>
          <p className="rounded-lg bg-[#fce4e2] px-3.5 py-3 text-[#8c2019]"><strong className="font-semibold">Lý do lỗi:</strong> {refund.failureReason}</p>
          <Button kind="primary" className="w-full" onClick={() => setDialog("reopen")}>Đối soát lại</Button>
        </>
      )}
      {refund.status === "PENDING" && (
        <form onSubmit={submit} noValidate className="space-y-4 border-t border-admin-line pt-4">
          <Field as="select" label="Cách hoàn" value={method} onChange={(e) => setMethod(e.target.value)}>
            {Object.entries(REFUND_METHOD).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </Field>
          {noBank ? (
            <p className="rounded-lg bg-[#fdefd3] px-3.5 py-3 text-[#6f3d00]">
              Cần thông tin tài khoản của khách trước khi chuyển khoản.
              <button type="button" onClick={() => setDialog("reopen")} className="ml-1 min-h-9 cursor-pointer font-semibold underline">Nhập thông tin</button>
            </p>
          ) : (
            <Field label="Mã giao dịch" maxLength={100} placeholder="Nhập sau khi đã hoàn tiền" value={ref} error={error} onChange={(e) => { setRef(e.target.value); setError(""); }} />
          )}
          <div className="flex flex-wrap gap-2.5">
            <Button type="submit" kind="primary" className="flex-1" disabled={noBank}>Xác nhận đã hoàn</Button>
            <Button kind="danger" onClick={() => setDialog("fail")}>Báo lỗi</Button>
          </div>
          <div>
            <Button kind="primary" icon="download" className="w-full" disabled>Xuất hóa đơn</Button>
            <p className="mt-1.5 text-center text-[13px] text-admin-mute">Xuất được sau khi xác nhận đã hoàn.</p>
          </div>
        </form>
      )}
      {dialog === "invoice" && <InvoiceDialog invoice={refundInvoice({ refund, customer, payment: payments.find((p) => p.id === refund.paymentTransactionId), processedBy: adminName(refund.processedByAdminId) })} onClose={() => setDialog(null)} />}
      {dialog === "reopen" && <ReopenDialog refund={refund} onClose={() => setDialog(null)} />}
      {dialog === "complete" && (
        <ConfirmDialog title="Xác nhận đã hoàn tiền" action="Xác nhận đã hoàn" onClose={() => setDialog(null)} onConfirm={async () => { await completeRefund(refund.id, { transferRef: ref.trim(), method }); onCompleted(); }}>
          Ghi nhận đã hoàn <strong className="font-semibold">{money(refund.amount)}</strong> cho <strong className="font-semibold">{customer}</strong>, mã giao dịch <strong className="font-semibold">{ref.trim()}</strong>. Thao tác này không sửa lại được.
        </ConfirmDialog>
      )}
      {dialog === "fail" && (
        <ConfirmDialog title="Báo hoàn tiền lỗi" action="Báo lỗi" kind="danger" field={{ label: "Lý do lỗi", placeholder: "Ví dụ: sai số tài khoản của khách", required: "Hãy nhập lý do hoàn tiền lỗi." }} onClose={() => setDialog(null)} onConfirm={(reason) => failRefund(refund.id, reason)}>
          Phiếu chuyển sang nhóm lỗi để đối soát lại.
        </ConfirmDialog>
      )}
    </Card>
  );
}

export default function AdminRefunds() {
  const { refunds, bookings, userName } = useAdmin();
  const now = useNow();
  const [tab, setTab] = useState("PENDING");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(null);

  const customerOf = (r) => bookings.find((b) => b.id === r.bookingId)?.customerName ?? userName(r.payerId) ?? "Khách hàng";
  const rows = refunds.filter((r) => r.status === tab && matches(query, r.bookingCode, customerOf(r), r.transferRef)).sort(tab === "COMPLETED" ? byTime("completedAt", -1) : byTime("requestedAt"));
  const current = rows.find((r) => r.id === picked) ?? rows[0];
  const waiting = refunds.filter((r) => r.status !== "COMPLETED");

  return (
    <>
      <PageHeader title="Hoàn tiền" note={waiting.length ? `${waiting.length} phiếu chưa xong, ${money(sum(waiting, "amount"))}` : "Các khoản cần trả lại cho khách"}>
        <SearchBox value={query} onChange={setQuery} placeholder="Tìm mã đơn, khách hàng" />
      </PageHeader>
      <Tabs label="Trạng thái phiếu hoàn" value={tab} onChange={(id) => { setTab(id); setPicked(null); }} tabs={Object.entries(REFUND_STATUS).map(([id, [label]]) => ({ id, label, count: id === "COMPLETED" ? 0 : refunds.filter((r) => r.status === id).length }))} />
      {rows.length === 0 ? (
        <Card><Empty icon="reply" title={query ? "Không tìm thấy phiếu phù hợp" : { PENDING: "Không có phiếu chờ hoàn tiền", FAILED: "Không có phiếu bị lỗi", COMPLETED: "Chưa hoàn khoản nào" }[tab]} /></Card>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[2fr_1fr]">
          <Card>
            <Table
              key={`${tab}-${query}`}
              caption="Phiếu hoàn tiền"
              rows={rows}
              selected={current.id}
              onSelect={(r) => setPicked(r.id)}
              columns={[
                { label: "Mã đơn", cell: (r) => <strong className="font-semibold">{r.bookingCode}</strong> },
                { label: "Khách hàng", cell: customerOf },
                { label: "Lý do", cell: (r) => REFUND_REASON[r.reason] },
                tab === "COMPLETED" ? { label: "Hoàn lúc", cell: (r) => dateTime(r.completedAt) } : { label: "Đã chờ", cell: (r) => span(now - new Date(r.requestedAt)) },
                { label: "Số tiền", right: true, cell: (r) => <strong className="font-semibold">{money(r.amount)}</strong> },
              ]}
            />
          </Card>
          <Panel key={`${current.id}-${current.status}`} refund={current} customer={customerOf(current)} onCompleted={() => { setPicked(current.id); setTab("COMPLETED"); }} />
        </div>
      )}
    </>
  );
}
