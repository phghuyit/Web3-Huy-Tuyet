"use client";

import Link from "next/link";
import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { byTime, dateTime, money, span, sum, useNow } from "../../_components/format";
import { InvoiceDialog, payoutInvoice } from "../../_components/Invoice";
import { Button, Card, ConfirmDialog, Empty, Facts, Field, Kpi, PageHeader, Person, Table, Tabs } from "../../_components/ui";

// Gom các giao dịch theo sitter_id
function groupBySitter(payments, sitters, bookings) {
  const groups = new Map();
  payments.forEach((p) => {
    if (!groups.has(p.sitterId)) {
      const profile = sitters.find((s) => s.userId === p.sitterId);
      groups.set(p.sitterId, { id: p.sitterId, profile, name: profile?.fullName ?? bookings.find((b) => b.id === p.bookingId)?.sitterName ?? "Bảo mẫu", items: [] });
    }
    groups.get(p.sitterId).items.push(p);
  });
  return [...groups.values()].map((g) => ({ ...g, amount: sum(g.items, "amount"), fee: sum(g.items, "platformFee"), earning: sum(g.items, "sitterEarning") })).sort((a, b) => b.earning - a.earning);
}
const hasBank = (profile) => Boolean(profile?.bankName && profile.bankAccountNo && profile.bankAccountHolder);

function PayPanel({ group, onPaid }) {
  const { markPaid } = useAdmin();
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const { profile } = group;
  const submit = (e) => {
    e.preventDefault();
    if (!ref.trim()) return setError("Hãy nhập mã giao dịch ngân hàng sau khi chuyển khoản.");
    setConfirming(true);
  };
  return (
    <Card>
      <form onSubmit={submit} noValidate className="space-y-5">
        <h2><Person name={group.name} sub={`${group.items.length} đơn chờ chi trả`} size="size-12 text-base" /></h2>
        <p><span className="block text-[13px] text-admin-mute">Cần chuyển</span><strong className="text-3xl font-bold">{money(group.earning)}</strong></p>
        {hasBank(profile) ? (
          <Facts rows={[["Ngân hàng", profile.bankName], ["Số tài khoản", profile.bankAccountNo], ["Chủ tài khoản", profile.bankAccountHolder]]} />
        ) : (
          <p className="rounded-lg bg-[#fdefd3] px-3.5 py-3 text-[#6f3d00]">Bảo mẫu chưa có đủ thông tin tài khoản ngân hàng nên chưa chi trả được.</p>
        )}
        <ul className="divide-y divide-admin-line border-y border-admin-line">
          {group.items.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
              <span><strong className="block font-semibold">{p.bookingCode}</strong><span className="text-[13px] text-admin-mute">Hoàn thành {dateTime(p.settledAt)}</span></span>
              <strong className="shrink-0 font-semibold whitespace-nowrap">{money(p.sitterEarning)}</strong>
            </li>
          ))}
        </ul>
        <Field label="Mã giao dịch ngân hàng" placeholder="Nhập sau khi đã chuyển khoản" maxLength={100} value={ref} error={error} disabled={!hasBank(profile)} onChange={(e) => { setRef(e.target.value); setError(""); }} />
        <Button type="submit" kind="primary" className="w-full" disabled={!hasBank(profile)}>Xác nhận đã chuyển</Button>
        <div>
          <Button kind="primary" icon="download" className="w-full" disabled>Xuất hóa đơn</Button>
          <p className="mt-1.5 text-center text-[13px] text-admin-mute">Xuất được sau khi xác nhận đã chuyển.</p>
        </div>
      </form>
      {confirming && (
        <ConfirmDialog title="Xác nhận đã chuyển khoản" action="Xác nhận đã chuyển" onClose={() => setConfirming(false)} onConfirm={() => { markPaid(group.items.map((p) => p.id), ref.trim()); onPaid(); }}>
          Ghi nhận đã chuyển <strong className="font-semibold">{money(group.earning)}</strong> cho <strong className="font-semibold">{group.name}</strong>, mã giao dịch <strong className="font-semibold">{ref.trim()}</strong>. Bảo mẫu sẽ nhận thông báo và không sửa lại được.
        </ConfirmDialog>
      )}
    </Card>
  );
}

export default function AdminPayouts() {
  const { payments, sitters, bookings, adminName } = useAdmin();
  const now = useNow();
  const [tab, setTab] = useState("READY_FOR_PAYOUT");
  const [picked, setPicked] = useState(null);
  const [invoice, setInvoice] = useState(null);

  const by = (status) => payments.filter((p) => p.payoutStatus === status);
  const [holding, disputed, ready, paid] = ["HOLDING", "DISPUTED", "READY_FOR_PAYOUT", "PAID"].map(by);
  const groups = groupBySitter(ready, sitters, bookings);
  const current = groups.find((g) => g.id === picked) ?? groups[0];
  const sitterName = (p) => sitters.find((s) => s.userId === p.sitterId)?.fullName ?? bookings.find((b) => b.id === p.bookingId)?.sitterName ?? "–";
  // Một lần chuyển khoản có thể gồm nhiều đơn: hóa đơn gom đủ các đơn đó
  const openInvoice = (p) =>
    setInvoice(payoutInvoice({
      items: paid.filter((x) => x.sitterId === p.sitterId && x.payoutTransferRef === p.payoutTransferRef && x.payoutPaidAt === p.payoutPaidAt),
      name: sitterName(p),
      profile: sitters.find((s) => s.userId === p.sitterId),
      paidBy: adminName(p.payoutPaidByAdminId),
    }));
  const code = { label: "Mã đơn", cell: (p) => <strong className="font-semibold">{p.bookingCode}</strong> };
  const sitter = { label: "Bảo mẫu", cell: sitterName };
  const earning = { label: "Bảo mẫu nhận", right: true, cell: (p) => money(p.sitterEarning) };

  return (
    <>
      <PageHeader title="Chi trả bảo mẫu" note="Các đơn đã qua 3 ngày khiếu nại, gom theo bảo mẫu" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon="lock" tone="blue" label="Đang giữ 3 ngày" value={money(sum(holding, "sitterEarning"))} note={`${holding.length} đơn`} />
        <Kpi icon="wallet" tone="amber" label="Chờ chi trả" value={money(sum(ready, "sitterEarning"))} note={`${ready.length} đơn, ${groups.length} bảo mẫu`} />
        <Kpi icon="alert" tone="red" label="Có khiếu nại" value={money(sum(disputed, "sitterEarning"))} note={`${disputed.length} đơn`} />
        <Kpi icon="check" tone="green" label="Đã trả từ trước đến nay" value={money(sum(paid, "sitterEarning"))} note={`${paid.length} đơn`} />
      </div>
      <Tabs
        label="Trạng thái chi trả"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "READY_FOR_PAYOUT", label: "Chờ chi trả", count: groups.length },
          { id: "HOLDING", label: "Đang giữ", count: holding.length },
          { id: "DISPUTED", label: "Có khiếu nại", count: disputed.length },
          { id: "PAID", label: "Đã trả" },
        ]}
      />

      {tab === "READY_FOR_PAYOUT" &&
        (groups.length === 0 ? (
          <Card><Empty icon="wallet" title="Không có khoản nào chờ chi trả">Khoản tiền chuyển sang đây sau 3 ngày giữ tiền mà khách không khiếu nại.</Empty></Card>
        ) : (
          <div className="grid items-start gap-4 xl:grid-cols-[2fr_1fr]">
            <Card>
              <Table
                caption="Bảo mẫu chờ chi trả"
                rows={groups}
                selected={current.id}
                onSelect={(g) => setPicked(g.id)}
                footer={["Tổng cộng", "", ready.length, money(sum(groups, "amount")), money(sum(groups, "fee")), money(sum(groups, "earning"))]}
                columns={[
                  { label: "Bảo mẫu", cell: (g) => <Person name={g.name} /> },
                  { label: "Tài khoản nhận", cell: (g) => (hasBank(g.profile) ? <><span className="block font-semibold">{g.profile.bankAccountNo}</span><span className="text-[13px] text-admin-mute">{g.profile.bankName}</span></> : <span className="text-[#8a4b00]">Chưa có</span>) },
                  { label: "Đơn", right: true, cell: (g) => g.items.length },
                  { label: "Khách trả", right: true, cell: (g) => money(g.amount) },
                  { label: "Phí sàn", right: true, cell: (g) => money(g.fee) },
                  { label: "Bảo mẫu nhận", right: true, cell: (g) => <strong className="font-semibold">{money(g.earning)}</strong> },
                ]}
              />
            </Card>
            <PayPanel key={current.id} group={current} onPaid={() => { setPicked(null); setTab("PAID"); }} />
          </div>
        ))}

      {tab === "HOLDING" && (
        <Card>
          <Table
            caption="Khoản đang giữ"
            rows={[...holding].sort(byTime("payoutAvailableAt"))}
            empty={<Empty icon="lock" title="Không có khoản nào đang giữ" />}
            columns={[
              code,
              sitter,
              { label: "Hoàn thành", cell: (p) => dateTime(p.settledAt) },
              { label: "Hết hạn giữ", cell: (p) => dateTime(p.payoutAvailableAt) },
              // Việc chuyển sang READY_FOR_PAYOUT do cron job của payment-service làm
              { label: "Còn lại", cell: (p) => { const left = new Date(p.payoutAvailableAt) - now; return left > 0 ? span(left) : "Đã đủ hạn, chờ hệ thống cập nhật"; } },
              earning,
            ]}
          />
        </Card>
      )}
      {tab === "DISPUTED" && (
        <Card title={disputed.length > 0 ? "Tiền đang đóng băng" : undefined} aside={<Link href="/admin/disputes" className="text-sm font-semibold text-admin-accent hover:underline">Mở trang Khiếu nại</Link>}>
          <Table caption="Khoản có khiếu nại" rows={[...disputed].sort(byTime("disputedAt"))} empty={<Empty icon="alert" title="Không có khoản nào bị khiếu nại" />} columns={[code, sitter, { label: "Khiếu nại lúc", cell: (p) => dateTime(p.disputedAt) }, earning]} />
        </Card>
      )}
      {tab === "PAID" && (
        <Card>
          <Table
            caption="Lịch sử chi trả"
            rows={[...paid].sort(byTime("payoutPaidAt", -1))}
            empty={<Empty icon="check" title="Chưa có khoản nào được chi trả" />}
            columns={[code, sitter, { label: "Chuyển lúc", cell: (p) => dateTime(p.payoutPaidAt) }, { label: "Mã giao dịch", cell: (p) => p.payoutTransferRef }, { label: "Người chuyển", cell: (p) => adminName(p.payoutPaidByAdminId) ?? "–" }, earning, { label: "Hóa đơn", cell: (p) => <Button kind="primary" icon="download" aria-label={`Xuất hóa đơn đơn ${p.bookingCode}`} onClick={() => openInvoice(p)}>Xuất hóa đơn</Button> }]}
          />
        </Card>
      )}
      {invoice && <InvoiceDialog invoice={invoice} onClose={() => setInvoice(null)} />}
    </>
  );
}
