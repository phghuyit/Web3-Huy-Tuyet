"use client";

import { useState } from "react";
import AddressSelects from "@/components/ui/AddressSelects";
import Modal from "@/components/ui/Modal";
import { btn } from "../../_components/overview/shared";
import ServiceAreaPicker from "../../_components/ServiceAreaPicker";
import { FormField } from "../../_components/ui";
import { ageOf, ANIMAL_OPTIONS, GENDERS } from "./profileShared";

const PHONE = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Nhập họ và tên.";
  if (!form.birthday) errors.birthday = "Chọn ngày sinh.";
  else if (ageOf(form.birthday) < 18) errors.birthday = "Bảo mẫu cần từ 18 tuổi trở lên.";
  if (!PHONE.test(form.phone.replace(/[\s.]/g, ""))) errors.phone = "Số điện thoại Việt Nam gồm 10 số, ví dụ 0901 234 567.";
  if (!EMAIL.test(form.email.trim())) errors.email = "Email chưa đúng định dạng.";
  if (form.addressDetail.trim().length < 5) errors.addressDetail = "Nhập số nhà, tên đường.";
  if (!form.province) errors.province = "Chọn tỉnh / thành phố.";
  if (!form.ward) errors.ward = "Chọn phường / xã.";
  if (!form.serviceAreas.length) errors.serviceAreas = "Chọn ít nhất 1 khu vực.";
  if (!form.animals.length) errors.animals = "Chọn ít nhất 1 loài.";
  if (form.bio.trim().length < 30) errors.bio = "Viết ít nhất 30 ký tự để khách hiểu về bạn.";
  if (!(form.experienceYears >= 0 && form.experienceYears <= 50)) errors.experienceYears = "Số năm từ 0 đến 50.";
  return errors;
}

function CheckGroup({ legend, options, value, onChange, error }) {
  const toggle = (id) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  return (
    <fieldset>
      <legend className="mb-1.5 pl-1 text-sm font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.id} className="cursor-pointer rounded-full bg-cream px-3.5 py-1.5 text-sm font-bold transition hover:bg-lilac/50 has-checked:bg-lilac has-checked:text-grape has-focus-visible:outline-2 has-focus-visible:outline-grape">
            <input type="checkbox" checked={value.includes(option.id)} onChange={() => toggle(option.id)} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
      {error && <p className="mt-1 pl-1 text-xs font-bold text-alert">{error}</p>}
    </fieldset>
  );
}

// Hộp thoại chỉnh sửa hồ sơ: thông tin cá nhân + giới thiệu. Chỉ lưu khi bấm "Lưu hồ sơ".
export default function EditProfileDialog({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState("");
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const setValue = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    setFailed("");
    try {
      await onSave({ ...form, name: form.name.trim(), email: form.email.trim(), skills: form.skillsText.split(",").map((s) => s.trim()).filter(Boolean) });
    } catch {
      setFailed("Chưa lưu được hồ sơ. Kiểm tra kết nối rồi thử lại nhé.");
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Chỉnh sửa hồ sơ"
      titleId="edit-profile-title"
      size="max-w-2xl"
      onClose={onClose}
      footer={
        <>
          {failed && <p role="alert" className="mr-auto self-center text-sm font-bold text-alert">{failed}</p>}
          <button type="button" onClick={onClose} className={btn("outline")}>Hủy</button>
          <button type="submit" form="edit-profile-form" disabled={saving} className={btn("primary")}>{saving ? "Đang lưu…" : "Lưu hồ sơ"}</button>
        </>
      }
    >
      <form id="edit-profile-form" onSubmit={submit} noValidate className="space-y-5">
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 font-display text-lg font-bold">Thông tin cá nhân</legend>
          <FormField label="Họ và tên" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} className="sm:col-span-2" />
          <FormField label="Ngày sinh" type="date" value={form.birthday} onChange={set("birthday")} error={errors.birthday} />
          <FormField as="select" label="Giới tính" value={form.gender} onChange={set("gender")}>
            {Object.entries(GENDERS).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </FormField>
          <FormField label="Số điện thoại" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} />
          <FormField label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} hint="Đổi email đăng nhập ở trang Cài đặt." readOnly />
          <FormField label="Số nhà, tên đường" value={form.addressDetail} onChange={set("addressDetail")} error={errors.addressDetail} className="sm:col-span-2" />
          {/* Đổi tỉnh thì các khu vực đã chọn không còn đúng nên chọn lại từ đầu */}
          <AddressSelects
            Control={FormField}
            province={form.province}
            ward={form.ward}
            errors={errors}
            onChange={(place) => setForm((prev) => ({ ...prev, ...place, serviceAreas: place.province === prev.province ? prev.serviceAreas : [] }))}
          />
          <ServiceAreaPicker province={form.province} value={form.serviceAreas} onChange={setValue("serviceAreas")} error={errors.serviceAreas} className="text-sm sm:col-span-2" />
        </fieldset>

        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 font-display text-lg font-bold">Giới thiệu</legend>
          <FormField as="textarea" label="Giới thiệu bản thân" maxLength={600} value={form.bio} onChange={set("bio")} error={errors.bio} hint={`${form.bio.length}/600 ký tự`} className="sm:col-span-2" />
          <FormField label="Số năm kinh nghiệm" type="number" min={0} max={50} value={form.experienceYears} onChange={(event) => setValue("experienceYears")(event.target.value === "" ? "" : Number(event.target.value))} error={errors.experienceYears} />
          <FormField label="Chứng chỉ (nếu có)" value={form.certifications} onChange={set("certifications")} />
          <div className="sm:col-span-2">
            <CheckGroup legend="Thú cưng có thể chăm sóc" options={ANIMAL_OPTIONS} value={form.animals} onChange={setValue("animals")} error={errors.animals} />
          </div>
          <FormField label="Kỹ năng đặc biệt" value={form.skillsText} onChange={set("skillsText")} hint="Cách nhau bằng dấu phẩy" className="sm:col-span-2" />
          <FormField label="Thời gian có thể nhận chăm sóc" value={form.availability} onChange={set("availability")} className="sm:col-span-2" />
        </fieldset>
      </form>
    </Modal>
  );
}
