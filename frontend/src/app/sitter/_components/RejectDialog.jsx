"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { btn } from "./overview/shared";

const OTHER = "Lý do khác";
const REASONS = ["Lịch đã kín", "Không nhận loài thú cưng này", "Địa chỉ quá xa", OTHER];

// Hộp thoại từ chối đơn: bảo mẫu chọn lý do (hoặc tự nhập) để báo cho khách.
// TODO (nối backend): gửi lý do lên booking-service khi từ chối
export default function RejectDialog({ order, onConfirm, onClose }) {
  const [reason, setReason] = useState("");
  const [other, setOther] = useState("");
  const [tried, setTried] = useState(false);
  const finalReason = reason === OTHER ? other.trim() : reason;

  const submit = () => {
    setTried(true);
    if (finalReason) onConfirm(finalReason);
  };

  return (
    <Modal
      title="Từ chối đơn này?"
      titleId="reject-title"
      tone="bg-[#fde4e1]"
      onClose={onClose}
      footer={
        <>
          <button type="button" autoFocus onClick={onClose} className={btn("outline")}>Quay lại</button>
          <button type="button" onClick={submit} className={btn("danger")}>Từ chối đơn</button>
        </>
      }
    >
      <p className="text-cocoa/85">
        <b>{SERVICE_LABELS[order.service]}</b> cho bé {order.pet.name} của khách {order.customer} ({order.id}). Khách sẽ được báo để chọn bảo mẫu khác.
      </p>
      <fieldset className="mt-4">
        <legend className="mb-2 pl-1 text-sm font-extrabold">Lý do từ chối</legend>
        <div className="flex flex-wrap gap-2">
          {REASONS.map((item) => (
            <label
              key={item}
              className="cursor-pointer rounded-full bg-cream px-4 py-2 text-sm font-bold transition hover:bg-lilac/50 has-checked:bg-lilac has-checked:text-grape has-focus-visible:outline-2 has-focus-visible:outline-grape"
            >
              <input type="radio" name="reject-reason" value={item} checked={reason === item} onChange={() => setReason(item)} className="sr-only" />
              {item}
            </label>
          ))}
        </div>
        {reason === OTHER && (
          <label className="mt-3 block">
            <span className="mb-1.5 block pl-1 text-sm font-bold">Nhập lý do</span>
            <textarea
              rows={3}
              maxLength={200}
              value={other}
              onChange={(event) => setOther(event.target.value)}
              placeholder="Ví dụ: Tuần này mình có việc gia đình đột xuất."
              className="w-full resize-none rounded-[18px] border border-cocoa/20 bg-white px-4 py-3 text-sm outline-none focus-visible:border-grape focus-visible:ring-2 focus-visible:ring-grape/30"
            />
          </label>
        )}
        {tried && !finalReason && <p className="mt-1.5 pl-1 text-sm font-bold text-alert">{reason === OTHER ? "Nhập lý do từ chối." : "Chọn một lý do."}</p>}
      </fieldset>
    </Modal>
  );
}
