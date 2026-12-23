"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { btn } from "../../_components/overview/shared";

// Hộp thoại xác nhận cho thao tác quan trọng. onConfirm có thể là hàm async; lỗi sẽ hiện trong hộp thoại.
export default function ConfirmDialog({ title, children, confirmLabel, danger, disabled, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
    } catch {
      setError("Chưa thực hiện được, thử lại sau nhé.");
      setBusy(false);
    }
  };

  return (
    <Modal
      title={title}
      titleId="confirm-title"
      tone={danger ? "bg-[#fde4e1]" : "bg-lilac"}
      onClose={onClose}
      footer={
        <>
          {error && <p role="alert" className="mr-auto self-center text-sm font-bold text-alert">{error}</p>}
          <button type="button" autoFocus onClick={onClose} className={btn("outline")}>Quay lại</button>
          <button type="button" onClick={confirm} disabled={busy || disabled} className={btn(danger ? "danger" : "primary")}>
            {busy ? "Đang xử lý…" : confirmLabel}
          </button>
        </>
      }
    >
      <div className="space-y-3 text-sm text-cocoa/90">{children}</div>
    </Modal>
  );
}
