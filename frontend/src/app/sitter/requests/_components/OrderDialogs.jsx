"use client";

import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { ORDER_STATUS, orderDates, orderPlace, orderUnits } from "../../_components/orderShared";
import { ANIMAL_LABELS, btn, DetailRow, PetFace } from "../../_components/overview/shared";
import StatusBadge from "../../_components/StatusBadge";

// Chi tiết một đơn
// TODO (nối backend): lấy đủ thông tin đơn bằng GET /api/bookings/{id} (booking-service)
export function OrderDetailDialog({ order, status, onClose }) {
  return (
    <Modal
      title={`Đơn ${order.id}`}
      titleId="order-detail-title"
      onClose={onClose}
      footer={
        <>
          <button type="button" autoFocus onClick={onClose} className={btn("outline")}>Đóng</button>
          <Link href={`/sitter/messages?booking=${order.id}`} className={btn("soft")}>
            <Icon name="chat" className="size-4" />
            Nhắn khách
          </Link>
        </>
      }
    >
      <div className="flex items-center gap-3 rounded-[20px] bg-cream p-3">
        <PetFace animal={order.pet.animal} photo={order.pet.photo} name={order.pet.name} className="size-14" />
        <div className="min-w-0">
          <p className="font-extrabold">{SERVICE_LABELS[order.service]} · Bé {order.pet.name}</p>
          <StatusBadge status={status} className="mt-1" />
        </div>
      </div>
      <div className="mt-3 grid sm:grid-cols-2 sm:gap-x-4">
        <DetailRow icon="user" label="Khách hàng">{order.customer}</DetailRow>
        <DetailRow icon="paw" label="Thú cưng">{ANIMAL_LABELS[order.pet.animal] ?? "Thú cưng"} · Bé {order.pet.name}</DetailRow>
        <DetailRow icon="calendar" label="Thời gian">{orderDates(order)}</DetailRow>
        <DetailRow icon="clock" label="Thời lượng">{orderUnits(order)}</DetailRow>
        <DetailRow icon="pin" label="Địa điểm">{orderPlace(order)}</DetailRow>
        <DetailRow icon="wallet" label="Tổng giá trị">{formatVnd(order.total)}</DetailRow>
      </div>
      {order.note && (
        <p className="mt-2 rounded-2xl border border-cocoa/15 bg-cream px-4 py-2.5 text-sm">
          <b>Khách dặn:</b> {order.note}
        </p>
      )}
      {order.reason && ORDER_STATUS[status]?.icon === "close" && (
        <p className="mt-2 rounded-2xl bg-[#ece6e1] px-4 py-2.5 text-sm">
          <b>Lý do:</b> {order.reason}
        </p>
      )}
    </Modal>
  );
}

// Xác nhận đã chăm sóc xong
// TODO (nối backend): booking-service chưa có API chuyển IN_PROGRESS → COMPLETED
export function CompleteDialog({ order, onConfirm, onClose }) {
  return (
    <Modal
      title="Hoàn thành đơn này?"
      titleId="complete-title"
      tone="bg-mint"
      onClose={onClose}
      footer={
        <>
          <button type="button" autoFocus onClick={onClose} className={btn("outline")}>Quay lại</button>
          <button type="button" onClick={onConfirm} className={btn("primary")}>
            <Icon name="check" className="size-4" />
            Xác nhận hoàn thành
          </button>
        </>
      }
    >
      <p>
        Bạn đã chăm sóc xong bé <b>{order.pet.name}</b> ({SERVICE_LABELS[order.service]}, {orderDates(order)}) cho khách {order.customer}?
      </p>
      <p className="mt-2 text-sm text-cocoa/80">Khách sẽ được mời đánh giá. Nhớ viết nhật ký buổi cuối để khách yên tâm nhé.</p>
    </Modal>
  );
}
