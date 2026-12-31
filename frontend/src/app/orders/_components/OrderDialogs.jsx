"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { button } from "@/components/ui/button";
import { freeCancelUntil, useNow } from "@/lib/orders";
import { useSession } from "@/lib/session";

const REASONS = ["Thay đổi kế hoạch", "Bé bị ốm hoặc không thể đi", "Tìm được bảo mẫu khác", "Lý do khác"];

export function CancelDialog({ order, status, onConfirm, onClose }) {
  const now = useNow(1000);
  const paid = Boolean(order.paidAt);
  const late = paid && now > freeCancelUntil(order).getTime();
  const [reason, setReason] = useState("");
  const { user } = useSession();
  const [bank, setBank] = useState(() => [user?.bankName, user?.bankAccount, user?.bankHolder].filter(Boolean).join(" - ")); // lấy sẵn từ hồ sơ nếu đã lưu
  const [tried, setTried] = useState(false);

  const submit = () => {
    setTried(true);
    if (!reason || (paid && !bank.trim())) return;
    onConfirm({ reason, refundBankInfo: paid ? bank.trim() : undefined, lateCancel: late });
  };

  return (
    <Modal
      title="Hủy đơn này?"
      titleId="cancel-title"
      tone="bg-[#fde4e1]"
      onClose={onClose}
      footer={
        <>
          <button type="button" autoFocus onClick={onClose} className={button("white", "sm")}>Giữ đơn</button>
          <button type="button" onClick={submit} className={button("danger", "sm")}>Hủy đơn</button>
        </>
      }
    >
      <p className="text-cocoa/80">
        {!paid
          ? "Bạn chưa thanh toán nên hủy đơn lúc này hoàn toàn miễn phí."
          : late
            ? "Đơn đã quá hạn hủy miễn phí, bạn sẽ được hoàn lại một phần tiền theo quy định của PawMew."
            : "Bạn đang trong thời hạn hủy miễn phí nên sẽ được hoàn lại đầy đủ số tiền đã thanh toán."}
      </p>

      <fieldset className="mt-4">
        <legend className="mb-1.5 pl-1 text-sm font-extrabold">Lý do hủy</legend>
        <div className="flex flex-wrap gap-2">
          {REASONS.map((item) => (
            <label key={item} className="cursor-pointer rounded-full border-2 border-cocoa/20 bg-white px-4 py-1.5 text-sm font-bold has-checked:border-cocoa has-checked:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-cocoa">
              <input type="radio" name="cancel-reason" value={item} checked={reason === item} onChange={() => setReason(item)} className="sr-only" />
              {item}
            </label>
          ))}
        </div>
        {tried && !reason && <p className="mt-1.5 pl-1 text-sm font-bold text-alert">Chọn một lý do.</p>}
      </fieldset>

      {paid && (
        <label className="mt-4 block">
          <span className="mb-1.5 block pl-1 text-sm font-extrabold">Thông tin nhận hoàn tiền</span>
          <textarea rows={2} value={bank} onChange={(e) => setBank(e.target.value)} maxLength={255} placeholder="Ngân hàng, số tài khoản, tên chủ tài khoản" className="w-full rounded-2xl border-2 border-cocoa/20 bg-white px-4 py-3 outline-none transition-colors focus:border-cocoa" />
          {tried && !bank.trim() && <span className="mt-1 block pl-1 text-sm font-bold text-alert">Nhập thông tin để PawMew chuyển lại tiền cho bạn.</span>}
        </label>
      )}
    </Modal>
  );
}
