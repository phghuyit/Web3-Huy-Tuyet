"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { button } from "@/components/ui/button";
import { formatVnd } from "@/lib/mock/home";
import { countdown, freeCancelUntil, useNow } from "@/lib/orders";
import { useSession } from "@/lib/session";

const LINK_MS = 15 * 60 * 1000; // link VNPay có hiệu lực 15 phút

// Màn thanh toán VNPay GIẢ LẬP. Thực tế: tạo payment_transactions (PENDING) và chuyển sang cổng VNPay.
export function PayDialog({ order, onPaid, onClose }) {
  const now = useNow(1000);
  const [linkExpiresAt, setLinkExpiresAt] = useState(() => Date.now() + LINK_MS);
  const [failed, setFailed] = useState(false);
  const left = linkExpiresAt - now;
  const expired = now > 0 && left <= 0;

  return (
    <Modal
      title="Thanh toán qua VNPay"
      titleId="pay-title"
      tone="bg-pink"
      onClose={onClose}
      footer={
        expired ? (
          <button type="button" onClick={() => { setLinkExpiresAt(Date.now() + LINK_MS); setFailed(false); }} className={button("pink", "sm")}>
            Tạo link mới
          </button>
        ) : (
          <>
            <button type="button" onClick={() => setFailed(true)} className={button("white", "sm")}>Thử thất bại</button>
            <button type="button" onClick={onPaid} className={button("pink", "sm")}>Thanh toán thành công</button>
          </>
        )
      }
    >
      <p className="rounded-2xl border-2 border-dashed border-cocoa/25 p-3 text-sm">
        Đây là màn <strong>giả lập</strong> cổng VNPay để xem luồng. Chưa có giao dịch thật nào được tạo.
      </p>
      <dl className="mt-4 space-y-2">
        <div className="flex justify-between gap-4"><dt className="text-cocoa/70">Mã đơn</dt><dd className="font-bold">{order.id}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-cocoa/70">Bảo mẫu</dt><dd className="font-bold">{order.sitterName}</dd></div>
        <div className="flex justify-between gap-4 border-t-2 border-cocoa/10 pt-2"><dt className="font-extrabold">Số tiền</dt><dd className="font-display text-2xl font-extrabold">{formatVnd(order.total)}</dd></div>
      </dl>
      <p className={`mt-4 text-sm font-bold tabular-nums ${expired ? "text-alert" : ""}`}>
        {expired ? "Link thanh toán đã hết hạn. Chỗ của bạn vẫn được giữ, hãy tạo link mới." : `Link thanh toán còn hiệu lực ${countdown(left)}.`}
      </p>
      {failed && !expired && <p role="alert" className="mt-2 text-sm font-bold text-alert">Giao dịch không thành công. Bạn có thể thử lại trong thời hạn của link.</p>}
    </Modal>
  );
}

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
