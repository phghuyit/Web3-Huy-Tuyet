"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import { btn } from "../../_components/overview/shared";
import { FormField, SectionTitle, SURFACE } from "../../_components/ui";

const BANKS = ["Vietcombank", "Techcombank", "VietinBank", "BIDV", "Agribank", "MB Bank", "ACB", "TPBank", "VPBank", "Sacombank"];

// Hộp thoại cập nhật tài khoản: kiểm tra dữ liệu, chỉ giữ lại 4 số cuối sau khi lưu
// TODO (nối backend): lưu bankName / bankAccountNo / bankAccountHolder qua API cập nhật SitterProfile, xác minh tài khoản
function BankDialog({ bank, onSave, onClose }) {
  const [form, setForm] = useState({ bankName: bank.bankName, accountNo: "", holder: bank.holder });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const digits = form.accountNo.replace(/\s/g, "");
    const next = {};
    if (!form.bankName) next.bankName = "Chọn ngân hàng.";
    if (!/^\d{6,19}$/.test(digits)) next.accountNo = "Số tài khoản gồm 6–19 chữ số.";
    if (form.holder.trim().length < 3) next.holder = "Nhập tên chủ tài khoản như trên thẻ.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    onSave({ bankName: form.bankName, holder: form.holder.trim().toUpperCase(), last4: digits.slice(-4), verified: false });
  };

  return (
    <Modal
      title="Cập nhật tài khoản nhận tiền"
      titleId="bank-title"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btn("outline")}>Hủy</button>
          <button type="submit" form="bank-form" disabled={saving} className={btn("primary")}>{saving ? "Đang lưu…" : "Lưu tài khoản"}</button>
        </>
      }
    >
      <form id="bank-form" onSubmit={submit} noValidate className="space-y-3">
        <FormField as="select" label="Ngân hàng" value={form.bankName} onChange={set("bankName")} error={errors.bankName}>
          <option value="">Chọn ngân hàng</option>
          {BANKS.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </FormField>
        <FormField label="Số tài khoản" inputMode="numeric" autoComplete="off" value={form.accountNo} onChange={set("accountNo")} error={errors.accountNo} hint="Sau khi lưu, chỉ hiển thị 4 số cuối." />
        <FormField label="Chủ tài khoản" value={form.holder} onChange={set("holder")} error={errors.holder} hint="Viết hoa, không dấu, trùng tên trên căn cước." />
        <p className="rounded-2xl bg-cream px-4 py-3 text-xs text-cocoa/80">Tài khoản mới cần được xác minh lại trước khi nhận tiền. Tên chủ tài khoản phải trùng với giấy tờ đã xác minh.</p>
      </form>
    </Modal>
  );
}

// Thẻ tài khoản nhận tiền: số tài khoản luôn che, chỉ hiện 4 số cuối
export default function BankCard({ bank: initial }) {
  const [bank, setBank] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <section aria-labelledby="bank-title-card" className={SURFACE}>
      <SectionTitle id="bank-title-card" icon="bank" tone="bg-pink" title="Tài khoản nhận tiền" />
      <div className="rounded-[20px] bg-grape p-5 text-white">
        <p className="text-sm font-bold text-white/80">{bank.bankName}</p>
        <p className="mt-3 font-display text-xl tracking-widest tabular-nums" aria-label={`Số tài khoản kết thúc bằng ${bank.last4}`}>
          •••• •••• {bank.last4}
        </p>
        <p className="mt-3 text-xs text-white/75">Chủ tài khoản</p>
        <p className="font-extrabold">{bank.holder}</p>
      </div>
      <p className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${bank.verified ? "bg-mint text-[#2f5d27]" : "bg-peach text-[#8a4a2b]"}`}>
        <Icon name={bank.verified ? "shield" : "clock"} className="size-3.5" />
        {bank.verified ? "Đã xác minh" : "Đang chờ xác minh"}
      </p>
      <p role="status" className={message ? "mt-2 text-sm font-bold text-[#2f5d27]" : "sr-only"}>{message}</p>
      <button type="button" onClick={() => setEditing(true)} className={`${btn("soft")} mt-4 w-full`}>
        <Icon name="edit" className="size-4" />
        Cập nhật tài khoản
      </button>
      {editing && (
        <BankDialog
          bank={bank}
          onClose={() => setEditing(false)}
          onSave={(next) => {
            setBank(next);
            setEditing(false);
            setMessage("Đã lưu tài khoản mới, đang chờ xác minh.");
          }}
        />
      )}
    </section>
  );
}
