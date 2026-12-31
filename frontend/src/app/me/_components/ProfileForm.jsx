"use client";

import { useState } from "react";
import AddressSelects from "@/components/ui/AddressSelects";
import Field from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/Form";
import { placeText } from "@/lib/address";
import { useSession } from "@/lib/session";
import { CatFace } from "@/components/art/Mascots";
import Icon from "@/components/ui/Icon";
import ServiceArt from "@/components/art/ServiceArt";
import PasswordForm from "./PasswordForm";

// Số điện thoại Việt Nam: 10 số bắt đầu bằng 0 (cho phép khoảng trắng, dấu chấm, gạch)
const phoneOk = (v) => /^0\d{9}$/.test(v.replace(/[\s.-]/g, ""));
const area = "w-full rounded-2xl border-2 border-cocoa/20 bg-white px-4 py-3 outline-none transition-colors focus:border-cocoa";

function Group({ title, note, children }) {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-lg font-extrabold">{title}</h3>
        {note && <p className="text-sm text-cocoa/70">{note}</p>}
      </div>
      {children}
    </section>
  );
}

const TABS = [
  { id: "me", label: "Cá nhân", fields: ["name", "phone", "emergencyName", "emergencyPhone"] },
  { id: "home", label: "Địa chỉ", fields: ["address"] },
  { id: "bank", label: "Nhận hoàn tiền", fields: ["bankName", "bankAccount", "bankHolder"] },
  { id: "pass", label: "Mật khẩu", fields: [] },
];

export default function ProfileForm() {
  const { user, updateProfile } = useSession();
  const [f, setF] = useState({
    name: user.name ?? "",
    phone: user.phone ?? "",
    address: user.address ?? "",
    ward: user.ward ?? "",
    province: user.province ?? "",
    emergencyName: user.emergencyName ?? "",
    emergencyPhone: user.emergencyPhone ?? "",
    bankName: user.bankName ?? "",
    bankAccount: user.bankAccount ?? "",
    bankHolder: user.bankHolder ?? "",
  });
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState("me");
  const bind = (key) => ({
    value: f[key],
    onChange: (e) => {
      setF((prev) => ({ ...prev, [key]: e.target.value }));
      setSaved(false);
    },
  });

  const addressParts = [f.address, f.ward, f.province].filter((v) => v.trim()).length;
  const errors = {
    name: f.name.trim().length < 2 ? "Nhập họ tên của bạn (ít nhất 2 ký tự)." : "",
    phone: f.phone.trim() && !phoneOk(f.phone) ? "Số điện thoại gồm 10 số, bắt đầu bằng 0." : "",
    address: addressParts > 0 && addressParts < 3 ? "Nhập đủ địa chỉ, tỉnh/thành phố và phường/xã, hoặc để trống cả ba." : "",
    emergencyPhone: f.emergencyPhone.trim() && !phoneOk(f.emergencyPhone) ? "Số điện thoại gồm 10 số, bắt đầu bằng 0." : f.emergencyName.trim() && !f.emergencyPhone.trim() ? "Nhập số điện thoại người liên hệ." : "",
    emergencyName: f.emergencyPhone.trim() && !f.emergencyName.trim() ? "Nhập tên người liên hệ." : "",
  };
  const bankParts = [f.bankName, f.bankAccount, f.bankHolder].filter((v) => v.trim()).length;
  errors.bankName = bankParts > 0 && !f.bankName.trim() ? "Nhập tên ngân hàng." : "";
  errors.bankAccount = bankParts > 0 && !/^\d{6,20}$/.test(f.bankAccount.replace(/[\s.-]/g, "")) ? "Số tài khoản gồm 6 đến 20 chữ số." : "";
  errors.bankHolder = bankParts > 0 && !f.bankHolder.trim() ? "Nhập tên chủ tài khoản." : "";
  const bad = Object.values(errors).some(Boolean);

  const save = () => {
    setTried(true);
    setSaved(false);
    if (bad) {
      // chuyển tới tab đầu tiên có lỗi
      const first = TABS.find((t) => t.fields.some((k) => errors[k]));
      if (first) setTab(first.id);
      return;
    }
    updateProfile(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])));
    setSaved(true);
  };
  const show = (key) => (tried ? errors[key] : "");

  const previewText = placeText(f.address, f.ward, f.province);
  // Mức hoàn thiện tính trên thông tin đã lưu (không tính phần đang gõ dở)
  const steps = [
    { text: "Ảnh đại diện", ok: Boolean(user.avatar) },
    { text: "Số điện thoại", ok: Boolean(user.phone) },
    { text: "Liên hệ khẩn cấp", ok: Boolean(user.emergencyName && user.emergencyPhone) },
    { text: "Địa chỉ mặc định", ok: Boolean(user.address && user.ward && user.province), tab: "home" },
    { text: "Tài khoản nhận hoàn tiền", ok: Boolean(user.bankName && user.bankAccount && user.bankHolder), tab: "bank" },
  ];
  const done = steps.filter((st) => st.ok).length;
  const hasError = (t) => tried && t.fields.some((k) => errors[k]);

  return (
    <div className="mt-8 rounded-[28px] border-2 border-cocoa/15 bg-white p-6 shadow-soft sm:p-8">
      <h2 className="text-2xl font-extrabold">Thông tin tài khoản</h2>
      <div role="tablist" aria-label="Nhóm thông tin" className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-full border-2 px-5 py-2 font-extrabold transition-colors ${tab === t.id ? "border-cocoa bg-lilac" : "border-cocoa/20 bg-white hover:border-cocoa/50"}`}
          >
            {t.label}
            {hasError(t) && <span className="ml-2 inline-block size-2 rounded-full bg-alert align-middle" aria-label="có mục chưa hợp lệ" />}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <div role="tabpanel" id="panel-me" aria-labelledby="tab-me" hidden={tab !== "me"} className="grid items-start gap-8 lg:grid-cols-[minmax(0,34rem)_1fr]">
          <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email" name="email" type="email" value={user.email} readOnly hint="Email dùng để đăng nhập nên không đổi được." />
            <Field label="Họ và tên" name="fullName" autoComplete="name" maxLength={255} {...bind("name")} error={show("name")} />
            <Field label="Số điện thoại" name="phone" type="tel" autoComplete="tel" maxLength={20} {...bind("phone")} error={show("phone")} hint="Chỉ bảo mẫu của đơn đã xác nhận mới thấy số này." />
          </div>
          <Group title="Liên hệ khẩn cấp" note="Người thân để bảo mẫu gọi khi bé có sự cố mà không liên lạc được với bạn.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tên người liên hệ" name="emergencyName" maxLength={100} {...bind("emergencyName")} error={show("emergencyName")} />
              <Field label="Số điện thoại" name="emergencyPhone" type="tel" maxLength={20} {...bind("emergencyPhone")} error={show("emergencyPhone")} />
            </div>
          </Group>
          </div>

          <aside className="rounded-3xl border-2 border-cocoa/15 bg-lilac/40 p-6">
            <div className="flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-cocoa bg-white">
                {user.avatar ? <img src={user.avatar} alt="" className="size-full object-cover" /> : <CatFace className="w-12" />}
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold">Hồ sơ của bạn</h3>
                <p className="text-sm text-cocoa/70">Đã hoàn thiện {done}/{steps.length} mục</p>
              </div>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full border-2 border-cocoa bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-label="Mức hoàn thiện hồ sơ">
              <div className="h-full bg-pink transition-all" style={{ width: `${(done / steps.length) * 100}%` }} />
            </div>
            <ul className="mt-5 space-y-2.5">
              {steps.map((st) => (
                <li key={st.text} className="flex items-center gap-3">
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${st.ok ? "border-cocoa bg-mint" : "border-cocoa/30 bg-white"}`}>
                    {st.ok && <Icon name="check" className="size-3.5" />}
                  </span>
                  <span className={`flex-1 font-bold ${st.ok ? "" : "text-cocoa/60"}`}>{st.text}</span>
                  {!st.ok && st.tab && (
                    <button type="button" onClick={() => setTab(st.tab)} className="cursor-pointer text-sm font-extrabold underline underline-offset-4">Thêm</button>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-2xl bg-white/70 p-4 text-sm">Hồ sơ càng đầy đủ, bảo mẫu càng yên tâm nhận bé và bạn đặt lịch càng nhanh.</p>
          </aside>
        </div>

        <div role="tabpanel" id="panel-home" aria-labelledby="tab-home" hidden={tab !== "home"} className="grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-extrabold">Địa chỉ mặc định</h3>
              <p className="text-sm text-cocoa/70">Không bắt buộc, nhưng có sẵn thì đặt lịch nhanh hơn.</p>
            </div>
            <Field label="Địa chỉ nhà" name="address" autoComplete="street-address" maxLength={255} placeholder="Số nhà, tên đường" {...bind("address")} error={show("address")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <AddressSelects
                province={f.province}
                ward={f.ward}
                onChange={(place) => {
                  setF((prev) => ({ ...prev, ...place }));
                  setSaved(false);
                }}
              />
            </div>
          </div>
          <aside className="rounded-3xl border-2 border-cocoa/15 bg-peach/40 p-6">
            <div className="flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-cocoa bg-white"><ServiceArt kind="hotel" className="w-12" /></span>
              <div>
                <h3 className="text-lg font-extrabold">Đặt lịch nhanh hơn</h3>
                <p className="text-sm text-cocoa/70">Địa chỉ này tự điền vào form đặt lịch.</p>
              </div>
            </div>
            <p className="mt-5 text-sm font-extrabold">Dùng cho các dịch vụ tại nhà bạn</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {["Dắt dạo", "Tắm và chăm sóc", "Ghé thăm tại nhà"].map((t) => (
                <li key={t} className="rounded-full border-2 border-cocoa bg-white px-3 py-1 text-sm font-bold">{t}</li>
              ))}
            </ul>
            <p className="mt-5 text-sm font-extrabold">Địa chỉ sẽ được điền như sau</p>
            <div className="mt-2 flex items-start gap-3 rounded-2xl border-2 border-dashed border-cocoa/30 bg-white/70 p-4">
              <Icon name="pin" className="mt-0.5 size-5 shrink-0" />
              <p className={previewText ? "font-bold" : "text-cocoa/60"}>{previewText || "Chưa có địa chỉ. Nhập bên trái để xem thử."}</p>
            </div>
            <p className="mt-4 text-sm text-cocoa/70">Mỗi lần đặt, bạn vẫn sửa được địa chỉ nếu bé ở nơi khác.</p>
          </aside>
        </div>

        <div role="tabpanel" id="panel-bank" aria-labelledby="tab-bank" hidden={tab !== "bank"} className="grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-extrabold">Tài khoản nhận hoàn tiền</h3>
              <p className="text-sm text-cocoa/70">Lưu sẵn để tự điền khi bạn hủy một đơn đã thanh toán. Không bắt buộc.</p>
            </div>
            <Field label="Ngân hàng" name="bankName" maxLength={100} placeholder="Ví dụ: Vietcombank" {...bind("bankName")} error={show("bankName")} />
            <Field label="Số tài khoản" name="bankAccount" inputMode="numeric" maxLength={24} {...bind("bankAccount")} error={show("bankAccount")} />
            <Field label="Tên chủ tài khoản" name="bankHolder" maxLength={100} placeholder="Viết đúng như trên thẻ" {...bind("bankHolder")} error={show("bankHolder")} />
          </div>
          <aside className="rounded-3xl border-2 border-cocoa/15 bg-mint/40 p-6">
            <div className="flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-cocoa bg-white"><CatFace className="w-12" /></span>
              <div>
                <h3 className="text-lg font-extrabold">Hoàn tiền thế nào?</h3>
                <p className="text-sm text-cocoa/70">Chỉ dùng khi bạn hủy đơn đã thanh toán.</p>
              </div>
            </div>
            <ul className="mt-5 space-y-3">
              {["Hủy trong thời hạn miễn phí: hoàn đủ số tiền đã trả.", "Hủy sau thời hạn đó: hoàn 95% số tiền đã trả, số tiền cụ thể hiện ngay khi bạn xác nhận hủy.", "Tiền chuyển về đúng tài khoản ở bên cạnh, tên chủ tài khoản cần trùng với thông tin ngân hàng."].map((t) => (
                <li key={t} className="flex gap-3">
                  <Icon name="check" className="mt-1 size-4 shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <div role="tabpanel" id="panel-pass" aria-labelledby="tab-pass" hidden={tab !== "pass"}>
          <PasswordForm />
        </div>
      </div>

      {tab !== "pass" && (
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t-2 border-cocoa/10 pt-5">
          <SubmitButton className="w-full sm:w-auto" onClick={save}>Lưu thay đổi</SubmitButton>
          {saved && <p role="status" className="font-bold text-cocoa">Đã lưu thông tin của bạn.</p>}
          {tried && bad && <p role="alert" className="font-bold text-alert">Còn mục chưa hợp lệ, xem các dòng đỏ.</p>}
        </div>
      )}
    </div>
  );
}
