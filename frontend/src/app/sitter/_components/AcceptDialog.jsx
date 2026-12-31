"use client";

import Modal from "@/components/ui/Modal";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { orderDates, orderPlace, orderUnits } from "./orderShared";
import { btn } from "./overview/shared";

// Hộp thoại xác nhận chấp nhận đơn: tóm tắt đơn rồi cho xác nhận hoặc quay lại.
// Dùng ở trang Tổng quan và trang Đơn nhận được.
// TODO (nối backend): gọi API chấp nhận đơn của booking-service (PENDING_SITTER → AWAITING_PAYMENT)
export default function AcceptDialog({ order, onConfirm, onClose }) {
  const rows = [
    ["Dịch vụ", SERVICE_LABELS[order.service]],
    ["Thú cưng", `Bé ${order.pet.name}`],
    ["Khách hàng", order.customer],
    ["Thời gian", order.start ? `${orderDates(order)} · ${orderUnits(order)}` : order.when],
    ["Địa điểm", orderPlace(order)],
  ];
  return (
    <Modal
      title="Nhận đơn này?"
      titleId="accept-title"
      tone="bg-mint"
      onClose={onClose}
      footer={
        <>
          <button type="button" autoFocus onClick={onClose} className={btn("outline")}>
            Quay lại
          </button>
          <button type="button" onClick={onConfirm} className={btn("primary")}>
            <Icon name="check" className="size-4" />
            Chấp nhận đơn
          </button>
        </>
      }
    >
      <dl className="divide-y divide-cocoa/10 rounded-[20px] bg-cream px-4">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2.5 text-sm">
            <dt className="text-cocoa/80">{label}</dt>
            <dd className="text-right font-bold">{value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="font-bold">Tổng giá trị đơn</dt>
          <dd className="font-display text-xl font-extrabold">{formatVnd(order.total)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-cocoa/80">Sau khi bạn chấp nhận, khách có 12 giờ để thanh toán, hoặc 3 giờ nếu dịch vụ bắt đầu trong chưa đầy 2 ngày. Lịch của bạn được giữ chỗ cho bé trong thời gian đó.</p>
    </Modal>
  );
}
