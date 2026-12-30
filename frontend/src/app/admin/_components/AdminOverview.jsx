"use client";

import Link from "next/link";
import { useAdmin } from "@/lib/admin";
import { Donut, ServiceChart } from "./Charts";
import { byTime, date, money, span, sum, useNow } from "./format";
import { BOOKING_STATUS, SERVICE } from "./labels";
import { Card, Empty, IconTile, Kpi, PageHeader, Status, Table } from "./ui";

const OPEN = ["CONFIRMED", "PENDING_SITTER", "IN_PROGRESS", "AWAITING_PAYMENT"];
const DAY = 86400000;
const dayOf = (value) => new Date(value).toDateString();

export default function AdminOverview() {
  const { bookings, payments, refunds, sitters } = useAdmin();
  const now = useNow();
  const today = new Date(now);

  const payout = (status) => payments.filter((p) => p.payoutStatus === status);
  const holding = payout("HOLDING");
  const ready = payout("READY_FOR_PAYOUT");
  const disputed = payout("DISPUTED");
  const paid = payout("PAID").filter((p) => {
    const at = new Date(p.payoutPaidAt);
    return at.getMonth() === today.getMonth() && at.getFullYear() === today.getFullYear();
  });
  const readySitters = new Set(ready.map((p) => p.sitterId)).size;
  const pendingKyc = sitters.filter((s) => s.kycStatus === "PENDING");
  const openRefunds = refunds.filter((r) => r.status !== "COMPLETED");
  const failedRefunds = openRefunds.filter((r) => r.status === "FAILED").length;

  const days = Array.from({ length: 7 }, (_, i) => new Date(now - (6 - i) * DAY)).map((day) => {
    const counts = Object.fromEntries(Object.keys(SERVICE).map((key) => [key, 0]));
    bookings
      .filter((b) => b.status === "COMPLETED" && dayOf(b.sitterCompletedAt) === day.toDateString())
      .forEach((b) => b.details.forEach((d) => (counts[d.serviceType] += 1)));
    return { date: day, counts };
  });
  const done = days.reduce((n, day) => n + Object.values(day.counts).reduce((a, b) => a + b, 0), 0);
  const open = OPEN.map((status) => ({ label: BOOKING_STATUS[status][0], value: bookings.filter((b) => b.status === status).length }));

  // Việc chờ lâu nhất trong từng nhóm
  const oldest = (list, key) => (list.length ? span(now - Math.min(...list.map((x) => new Date(x[key]).getTime()))) : "");
  const tasks = [
    { href: "/admin/disputes", icon: "alert", tone: "red", title: "Khiếu nại của khách", count: disputed.length, note: `${disputed.length} đơn, ${money(sum(disputed, "sitterEarning"))} đang đóng băng`, wait: oldest(disputed, "disputedAt") },
    { href: "/admin/sitters", icon: "shield", tone: "violet", title: "Hồ sơ bảo mẫu chờ duyệt", count: pendingKyc.length, note: `${pendingKyc.length} hồ sơ`, wait: oldest(pendingKyc, "kycSubmittedAt") },
    { href: "/admin/refunds", icon: "reply", tone: "amber", title: "Hoàn tiền cho khách", count: openRefunds.length, note: `${openRefunds.length} phiếu${failedRefunds ? `, ${failedRefunds} phiếu lỗi` : ""}`, wait: oldest(openRefunds, "requestedAt") },
    { href: "/admin/payouts", icon: "wallet", tone: "green", title: "Chi trả bảo mẫu", count: readySitters, note: `${readySitters} người, ${money(sum(ready, "sitterEarning"))}`, wait: oldest(ready, "payoutAvailableAt") },
  ].filter((task) => task.count > 0);

  return (
    <>
      <PageHeader title="Tổng quan" note={now ? `Hôm nay, ${date(now)}` : "Hôm nay"} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon="lock" tone="blue" label="Đang giữ 3 ngày" value={money(sum(holding, "sitterEarning"))} note={`${holding.length} đơn`} />
        <Kpi icon="wallet" tone="amber" label="Chờ chi trả" value={money(sum(ready, "sitterEarning"))} note={`${ready.length} đơn, ${readySitters} bảo mẫu`} />
        <Kpi icon="alert" tone="red" label="Có khiếu nại" value={money(sum(disputed, "sitterEarning"))} note={`${disputed.length} đơn`} />
        <Kpi icon="check" tone="green" label={now ? `Đã trả tháng ${today.getMonth() + 1}` : "Đã trả tháng này"} value={money(sum(paid, "sitterEarning"))} note={`${paid.length} đơn`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <Card title="Dịch vụ hoàn thành" aside={`7 ngày qua, ${done} lượt`} className="xl:col-span-3">
          {done ? <ServiceChart days={days} /> : <Empty icon="calendar" title="Chưa có dịch vụ hoàn thành">Biểu đồ hiện khi bảo mẫu bấm hoàn thành đơn trong 7 ngày gần nhất.</Empty>}
        </Card>
        <Card title="Đơn đang mở" className="xl:col-span-2">
          {open.some((x) => x.value) ? <div className="pt-6"><Donut items={open} caption="đơn đang mở" /></div> : <Empty icon="calendar" title="Không có đơn đang mở" />}
        </Card>
        <Card title="Đơn đặt lịch mới nhất" aside={<Link href="/admin/bookings" className="text-sm font-semibold text-admin-accent hover:underline">Xem tất cả</Link>} className="xl:col-span-3">
          <Table
            caption="Đơn đặt lịch mới nhất"
            rows={[...bookings].sort(byTime("createdAt", -1)).slice(0, 5)}
            empty={<Empty icon="calendar" title="Chưa có đơn đặt lịch" />}
            columns={[
              { label: "Mã đơn", cell: (b) => <strong className="font-semibold">{b.bookingCode}</strong> },
              { label: "Khách hàng", cell: (b) => b.customerName },
              { label: "Bảo mẫu", cell: (b) => b.sitterName },
              { label: "Bắt đầu", cell: (b) => date(b.serviceStartAt) },
              { label: "Trạng thái", cell: (b) => <Status map={BOOKING_STATUS} value={b.status} /> },
            ]}
          />
        </Card>
        <Card title="Việc cần xử lý" className="xl:col-span-2">
          {tasks.length === 0 ? (
            <Empty icon="check" title="Không còn việc nào đang chờ" />
          ) : (
            <ul className="divide-y divide-admin-line">
              {tasks.map((task) => (
                <li key={task.href}>
                  <Link href={task.href} className="flex items-center gap-3.5 rounded-lg py-3 hover:bg-[#fafaf8]">
                    <IconTile name={task.icon} tone={task.tone} className="size-10" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{task.title}</span>
                      <span className="block text-[13px] text-admin-mute">{task.note}</span>
                    </span>
                    <span className="text-[13px] whitespace-nowrap text-admin-mute">Chờ {task.wait}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
