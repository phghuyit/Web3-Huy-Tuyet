"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/ui/Icon";
import { changePassword, requestAccountLock, requestEmailChange, revokeSession } from "@/lib/api/sitterApi";
import { useSession } from "@/lib/session";
import { fmtAgo } from "../../_components/format";
import { btn } from "../../_components/overview/shared";
import { FormField, Notice, SectionTitle, SURFACE } from "../../_components/ui";
import ConfirmDialog from "./ConfirmDialog";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
const EMPTY_PASSWORD = { current: "", next: "", confirm: "" };

// Đổi mật khẩu (giao diện mẫu, không xử lý mật khẩu thật)
// TODO (nối backend): chưa có API đổi mật khẩu ở identity-pet-service
function PasswordForm() {
  const [form, setForm] = useState(EMPTY_PASSWORD);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ message: "" });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.current) next.current = "Nhập mật khẩu hiện tại.";
    if (form.next.length < 8 || !/[A-Za-z]/.test(form.next) || !/\d/.test(form.next)) next.next = "Ít nhất 8 ký tự, có cả chữ và số.";
    else if (form.next === form.current) next.next = "Mật khẩu mới phải khác mật khẩu hiện tại.";
    if (form.confirm !== form.next) next.confirm = "Mật khẩu nhập lại chưa khớp.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await changePassword();
      setForm(EMPTY_PASSWORD);
      setNotice({ message: "Đã đổi mật khẩu. Các thiết bị khác sẽ cần đăng nhập lại." });
    } catch {
      setNotice({ message: "Chưa đổi được mật khẩu, thử lại nhé.", tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate aria-labelledby="password-title" className="space-y-3">
      <h3 id="password-title" className="font-extrabold">Đổi mật khẩu</h3>
      <FormField label="Mật khẩu hiện tại" type="password" autoComplete="current-password" value={form.current} onChange={set("current")} error={errors.current} />
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Mật khẩu mới" type="password" autoComplete="new-password" value={form.next} onChange={set("next")} error={errors.next} hint="Ít nhất 8 ký tự, có cả chữ và số" />
        <FormField label="Nhập lại mật khẩu mới" type="password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} />
      </div>
      <Notice {...notice} />
      <button type="submit" disabled={saving} className={btn("primary")}>
        <Icon name="lock" className="size-4" />
        {saving ? "Đang đổi…" : "Đổi mật khẩu"}
      </button>
    </form>
  );
}

// Cập nhật email / số điện thoại
function ContactForm() {
  const { user, updateProfile } = useSession();
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || "0901 234 567");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ message: "" });

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!EMAIL.test(email.trim())) next.email = "Email chưa đúng định dạng.";
    if (!PHONE.test(phone.replace(/[\s.]/g, ""))) next.phone = "Số điện thoại gồm 10 số, ví dụ 0901 234 567.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      const messages = [];
      if (email.trim().toLowerCase() !== user.email.toLowerCase()) {
        await requestEmailChange(email.trim());
        messages.push(`Đã gửi liên kết xác nhận tới ${email.trim()}. Email đăng nhập chỉ đổi sau khi bạn bấm xác nhận.`);
      }
      if (phone !== (user.phone || "")) {
        updateProfile({ phone });
        messages.push("Đã lưu số điện thoại.");
      }
      setNotice({ message: messages.join(" ") || "Không có gì thay đổi." });
    } catch {
      setNotice({ message: "Chưa lưu được, thử lại nhé.", tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate aria-labelledby="contact-title" className="space-y-3">
      <h3 id="contact-title" className="font-extrabold">Email & số điện thoại</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField label="Email đăng nhập" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
        <FormField label="Số điện thoại" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} error={errors.phone} />
      </div>
      <Notice {...notice} />
      <button type="submit" disabled={saving} className={btn("soft")}>{saving ? "Đang lưu…" : "Cập nhật liên hệ"}</button>
    </form>
  );
}

// Thiết bị đang đăng nhập
function Sessions({ initial }) {
  const [sessions, setSessions] = useState(initial);
  const [busy, setBusy] = useState(null);
  const revoke = async (id) => {
    setBusy(id);
    await revokeSession(id);
    setSessions((prev) => prev.filter((item) => item.id !== id));
    setBusy(null);
  };
  return (
    <div>
      <h3 className="font-extrabold">Thiết bị đang đăng nhập</h3>
      <ul className="mt-2 divide-y divide-cocoa/10">
        {sessions.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-cream">
              <Icon name="device" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{item.device}</p>
              <p className="text-sm text-cocoa/80">
                {item.place} · {item.current ? <b className="text-[#2f5d27]">Thiết bị này</b> : `hoạt động ${fmtAgo(item.lastActive)}`}
              </p>
            </div>
            {!item.current && (
              <button type="button" onClick={() => revoke(item.id)} disabled={busy === item.id} className={btn("plain")}>
                {busy === item.id ? "Đang đăng xuất…" : "Đăng xuất"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Quyền riêng tư & bảo mật
export function SecuritySection({ sessions }) {
  const { logout } = useSession();
  const router = useRouter();
  const [confirmLogout, setConfirmLogout] = useState(false);
  return (
    <section id="security" aria-labelledby="security-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle id="security-title" icon="lock" tone="bg-pink" title="Quyền riêng tư & bảo mật" />
      <div className="space-y-6">
        <PasswordForm />
        <hr className="border-cocoa/10" />
        <ContactForm />
        <hr className="border-cocoa/10" />
        <Sessions initial={sessions} />
        <button type="button" onClick={() => setConfirmLogout(true)} className={btn("outline")}>
          <Icon name="logout" className="size-4" />
          Đăng xuất khỏi thiết bị này
        </button>
      </div>
      {confirmLogout && (
        <ConfirmDialog
          title="Đăng xuất?"
          confirmLabel="Đăng xuất"
          onClose={() => setConfirmLogout(false)}
          onConfirm={() => {
            logout();
            router.push("/");
          }}
        >
          <p>Bạn sẽ cần đăng nhập lại để quản lý đơn và lịch chăm sóc.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}

// Tài khoản: yêu cầu khóa tài khoản (cần xác nhận + lý do)
export function AccountSection() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [agree, setAgree] = useState(false);
  const [requested, setRequested] = useState(null);

  return (
    <section id="account" aria-labelledby="account-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle id="account-title" icon="alert" tone="bg-[#fde4e1]" title="Khóa tài khoản" />
      {requested ? (
        <Notice message={`Đã gửi yêu cầu khóa tài khoản lúc ${new Date(requested.requestedAt).toLocaleString("vi-VN")}. PawMew sẽ liên hệ xác nhận trong 24 giờ.`} />
      ) : (
        <>
          <p className="text-sm text-cocoa/85">Khóa tài khoản sẽ ẩn hồ sơ của bạn và dừng nhận đơn. Bạn cần hoàn thành hoặc hủy các đơn đang có trước. Muốn nghỉ ngắn ngày, hãy tắt &ldquo;Đang nhận đơn mới&rdquo; ở trên.</p>
          <button type="button" onClick={() => setOpen(true)} className={`${btn("danger")} mt-4`}>Yêu cầu khóa tài khoản</button>
        </>
      )}
      {open && (
        <ConfirmDialog
          title="Yêu cầu khóa tài khoản?"
          confirmLabel="Gửi yêu cầu"
          danger
          disabled={!agree}
          onClose={() => setOpen(false)}
          onConfirm={async () => {
            setRequested(await requestAccountLock(reason.trim()));
            setOpen(false);
          }}
        >
          <p>Sau khi PawMew xác nhận, hồ sơ của bạn sẽ bị ẩn và bạn không nhận được đơn mới. Thu nhập chưa thanh toán vẫn được chuyển như bình thường.</p>
          <FormField as="textarea" label="Lý do (không bắt buộc)" maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} />
          <label className="flex cursor-pointer items-start gap-2">
            <input type="checkbox" checked={agree} onChange={(event) => setAgree(event.target.checked)} className="mt-0.5 size-4 accent-[#b3261e]" />
            <span>Tôi hiểu tài khoản sẽ bị khóa sau khi được xác nhận.</span>
          </label>
        </ConfirmDialog>
      )}
    </section>
  );
}
