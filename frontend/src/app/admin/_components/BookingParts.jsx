import { useEffect, useState } from "react";
import { getCareLogs } from "@/lib/api/adminApi";
import { byTime, dateTime, money, date } from "./format";
import { ACTIVITY, CANCELLED_BY, SERVICE } from "./labels";
import { Gallery, Table } from "./ui";

// Các mốc đã xảy ra của một đơn, theo thứ tự thời gian
export function Timeline({ booking, payment }) {
  const steps = [
    ["Khách gửi yêu cầu", booking.createdAt],
    ["Đơn được nhận", booking.acceptedAt],
    ["Đơn bị từ chối", booking.rejectedAt],
    ["Khách thanh toán, đơn được xác nhận", booking.confirmedAt],
    ["Bắt đầu chăm sóc", booking.sitterStartAt],
    ["Hoàn thành chăm sóc", booking.sitterCompletedAt],
    ["Khách gửi khiếu nại", payment?.disputedAt],
    ["Đơn hết hạn", booking.expiredAt],
    [`${CANCELLED_BY[booking.cancelledBy] ?? ""} hủy đơn`.trim(), booking.cancelledAt],
    ["Đã chuyển khoản cho bảo mẫu", payment?.payoutPaidAt],
  ]
    .filter(([, at]) => at)
    .map(([label, at]) => ({ label, at }))
    .sort(byTime("at"));
  return (
    <ol className="space-y-2">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-4">
          <time dateTime={step.at} className="w-36 shrink-0 text-admin-mute">{dateTime(step.at)}</time>
          <span className="min-w-0 break-words">{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

export function ServiceLines({ booking }) {
  return (
    <Table
      caption="Dịch vụ trong đơn"
      rows={booking.details}
      empty={<p className="text-admin-mute">Chưa có dịch vụ.</p>}
      columns={[
        { label: "Dịch vụ", cell: (d) => SERVICE[d.serviceType] },
        { label: "Ngày", cell: (d) => (d.endDate && d.endDate !== d.startDate ? `${date(d.startDate)} đến ${date(d.endDate)}` : date(d.startDate)) },
        { label: "Thành tiền", right: true, cell: (d) => money(d.subtotalAmount) },
      ]}
    />
  );
}

export function CareLogs({ booking }) {
  const [logs, setLogs] = useState(null); // null: đang tải
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    getCareLogs(booking.id).then((list) => active && setLogs(list), (err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [booking.id]);
  if (error) return <p className="text-[#b3261e]">Không tải được nhật ký: {error}</p>;
  if (!logs) return <p className="text-admin-mute">Đang tải nhật ký...</p>;
  if (!logs.length) return <p className="text-admin-mute">Chưa có nhật ký chăm sóc.</p>;
  return (
    <ul className="space-y-4">
      {[...logs].sort(byTime("loggedAt")).map((log) => (
        <li key={log.id} className="space-y-2">
          <p><strong className="font-semibold">{ACTIVITY[log.activityType] ?? log.activityType}</strong> <span className="text-admin-mute">{dateTime(log.loggedAt)}</span></p>
          <p>{log.description}</p>
          {log.mediaUrls?.length > 0 && <Gallery label="Ảnh nhật ký" urls={log.mediaUrls} />}
        </li>
      ))}
    </ul>
  );
}
