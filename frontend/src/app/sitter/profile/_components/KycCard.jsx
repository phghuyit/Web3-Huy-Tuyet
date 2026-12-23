"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import Photo from "@/components/ui/Photo";
import { DOCUMENT_TYPES } from "@/lib/mock/sitterProfile";
import { fmtDate } from "../../_components/format";
import { btn } from "../../_components/overview/shared";
import { FormField, SectionTitle, SURFACE } from "../../_components/ui";

const KYC_STATUS = {
  DRAFT: { label: "Chưa xác minh", icon: "alert", chip: "bg-[#ece6e1] text-cocoa", text: "Gửi giấy tờ để nhận huy hiệu Đã xác minh và được ưu tiên hiển thị." },
  PENDING: { label: "Đang chờ duyệt", icon: "clock", chip: "bg-peach text-[#8a4a2b]", text: "PawMew đang kiểm tra giấy tờ, thường mất 1–2 ngày làm việc." },
  VERIFIED: { label: "Đã xác minh", icon: "shield", chip: "bg-mint text-[#2f5d27]", text: "Danh tính của bạn đã được xác minh. Khách sẽ thấy huy hiệu trên hồ sơ." },
  REJECTED: { label: "Bị từ chối", icon: "close", chip: "bg-[#fde4e1] text-alert", text: "Giấy tờ chưa hợp lệ. Xem lý do bên dưới và gửi lại nhé." },
};

// Số giấy tờ đã che, chỉ hiện 3 số cuối
const masked = (last3) => `•••••••••${last3}`;

// Khung giấy tờ minh họa (không dùng ảnh giấy tờ thật): hiện ảnh xem trước nếu vừa chọn, không thì là khung trống
function DocumentSlot({ label, preview }) {
  return (
    <figure className="min-w-0">
      {preview ? (
        <Photo src={preview} alt={label} className="aspect-[3/2] w-full rounded-2xl" />
      ) : (
        <div className="grid aspect-[3/2] place-items-center rounded-2xl border border-dashed border-cocoa/25 bg-cream text-cocoa/60" aria-hidden="true">
          <Icon name="idcard" className="size-10" />
        </div>
      )}
      <figcaption className="mt-1 text-center text-xs font-bold text-cocoa/75">{label}</figcaption>
    </figure>
  );
}

// Hộp thoại gửi hồ sơ xác minh
// TODO (nối backend): tải ảnh giấy tờ (kycDocumentUrls trong SitterProfileUpdateRequest), chuyển kycStatus sang PENDING
function KycDialog({ initial, onSubmit, onClose }) {
  const [form, setForm] = useState({ documentType: initial.documentType ?? "CCCD", nameOnDocument: initial.nameOnDocument ?? "", number: "", front: null, back: null, agree: false });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const pick = (key) => (event) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) setForm((prev) => ({ ...prev, [key]: URL.createObjectURL(file) }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const number = form.number.replace(/\s/g, "");
    const next = {};
    if (form.nameOnDocument.trim().length < 3) next.nameOnDocument = "Nhập họ tên đúng như trên giấy tờ.";
    if (form.documentType === "CCCD" && !/^\d{12}$/.test(number)) next.number = "Số căn cước gồm 12 chữ số.";
    if (form.documentType !== "CCCD" && !/^[A-Z0-9]{8,12}$/i.test(number)) next.number = "Số giấy tờ gồm 8–12 chữ hoặc số.";
    if (!form.front || !form.back) next.files = "Chọn đủ ảnh mặt trước và mặt sau.";
    if (!form.agree) next.agree = "Bạn cần đồng ý để PawMew xử lý giấy tờ.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    await onSubmit({ documentType: form.documentType, nameOnDocument: form.nameOnDocument.trim().toUpperCase(), documentLast3: number.slice(-3), previews: [form.front, form.back] });
  };

  return (
    <Modal
      title="Gửi hồ sơ xác minh"
      titleId="kyc-title"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btn("outline")}>Hủy</button>
          <button type="submit" form="kyc-form" disabled={saving} className={btn("primary")}>{saving ? "Đang gửi…" : "Gửi xác minh"}</button>
        </>
      }
    >
      <form id="kyc-form" onSubmit={submit} noValidate className="space-y-3">
        <FormField as="select" label="Loại giấy tờ" value={form.documentType} onChange={set("documentType")}>
          {Object.entries(DOCUMENT_TYPES).map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </FormField>
        <FormField label="Họ tên trên giấy tờ" value={form.nameOnDocument} onChange={set("nameOnDocument")} error={errors.nameOnDocument} />
        <FormField label="Số giấy tờ" inputMode={form.documentType === "CCCD" ? "numeric" : "text"} autoComplete="off" value={form.number} onChange={set("number")} error={errors.number} hint="Chỉ 3 số cuối được hiển thị sau khi gửi." />
        <div>
          <p className="mb-1.5 pl-1 text-sm font-bold">Ảnh giấy tờ</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              ["front", "Mặt trước"],
              ["back", "Mặt sau"],
            ].map(([key, label]) => (
              <label key={key} className="block cursor-pointer rounded-2xl transition hover:opacity-90 has-focus-visible:outline-2 has-focus-visible:outline-grape">
                <input type="file" accept="image/*" onChange={pick(key)} className="sr-only" />
                <DocumentSlot label={form[key] ? `${label} · bấm để đổi` : `${label} · bấm để chọn ảnh`} preview={form[key]} />
              </label>
            ))}
          </div>
          {errors.files && <p className="mt-1 pl-1 text-xs font-bold text-alert">{errors.files}</p>}
        </div>
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <input type="checkbox" checked={form.agree} onChange={(event) => setForm((prev) => ({ ...prev, agree: event.target.checked }))} className="mt-0.5 size-4 accent-[#5b45a8]" />
          <span>Tôi đồng ý cho PawMew dùng giấy tờ này chỉ để xác minh danh tính. Ảnh được mã hóa và không hiển thị cho khách.</span>
        </label>
        {errors.agree && <p className="pl-1 text-xs font-bold text-alert">{errors.agree}</p>}
      </form>
    </Modal>
  );
}

// Khối xác minh danh tính (KYC). Dữ liệu là mẫu: không có giấy tờ / ảnh giấy tờ thật.
export default function KycCard({ kyc, onSubmit }) {
  const [open, setOpen] = useState(false);
  const info = KYC_STATUS[kyc.status];
  const hasDocument = kyc.status !== "DRAFT";

  return (
    <section id="kyc" aria-labelledby="kyc-card-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle id="kyc-card-title" icon="idcard" tone="bg-mint" title="Xác minh danh tính" />
      <p className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold ${info.chip}`}>
        <Icon name={info.icon} className="size-4" />
        {info.label}
      </p>
      <p className="mt-2 text-sm text-cocoa/85">{info.text}</p>
      {kyc.status === "REJECTED" && kyc.rejectReason && <p className="mt-2 rounded-2xl bg-[#fde4e1] px-4 py-2.5 text-sm"><b>Lý do:</b> {kyc.rejectReason}</p>}

      {hasDocument && (
        <>
          <dl className="mt-4 space-y-2 text-sm">
            {[
              ["Loại giấy tờ", DOCUMENT_TYPES[kyc.documentType]],
              ["Họ tên trên giấy tờ", kyc.nameOnDocument],
              ["Số giấy tờ", masked(kyc.documentLast3)],
              ["Ngày gửi", fmtDate(kyc.submittedAt)],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-cocoa/80">{label}</dt>
                <dd className="text-right font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <DocumentSlot label="Mặt trước (đã ẩn)" preview={kyc.previews?.[0]} />
            <DocumentSlot label="Mặt sau (đã ẩn)" preview={kyc.previews?.[1]} />
          </div>
        </>
      )}

      <button
        type="button"
        disabled={kyc.status === "PENDING"}
        onClick={() => setOpen(true)}
        className={`${btn(kyc.status === "VERIFIED" ? "outline" : "primary")} mt-4 w-full`}
      >
        <Icon name={kyc.status === "VERIFIED" ? "edit" : "send"} className="size-4" />
        {kyc.status === "VERIFIED" ? "Cập nhật giấy tờ" : kyc.status === "PENDING" ? "Đang chờ duyệt" : "Gửi hồ sơ xác minh"}
      </button>
      {open && (
        <KycDialog
          initial={kyc}
          onClose={() => setOpen(false)}
          onSubmit={async (data) => {
            await onSubmit(data);
            setOpen(false);
          }}
        />
      )}
    </section>
  );
}
