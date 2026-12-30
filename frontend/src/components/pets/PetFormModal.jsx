"use client";

import { useEffect, useState } from "react";
import Field from "@/components/ui/Field";
import { button } from "@/components/ui/button";
import { Cat, Dog } from "@/components/art/Mascots";
import { Paw } from "@/components/art/Doodles";
import { ANIMALS } from "@/lib/mock/home";
import { usePets } from "@/lib/pets";
import { toSquareDataUrl } from "@/lib/image";

const area = "w-full rounded-2xl border-2 border-cocoa/20 bg-white px-4 py-3 outline-none transition-colors focus:border-cocoa";
const pill = "cursor-pointer rounded-full border-2 border-cocoa/20 bg-white px-5 py-2 font-bold has-checked:border-cocoa has-checked:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-cocoa";
const today = () => new Date().toLocaleDateString("sv-SE");

const iconKind = (item) => {
  const text = `${item?.slug ?? ""} ${item?.name ?? ""}`.toLowerCase();
  if (text.includes("cho") || text.includes("chó") || text.includes("dog")) return "dog";
  if (text.includes("meo") || text.includes("mèo") || text.includes("cat")) return "cat";
  return "small";
};

// Form thêm / sửa bé, dùng ở trang Hồ sơ và trong form đặt lịch. onSave nhận dữ liệu đã kiểm tra.
export default function PetFormModal({ pet, onSave, onClose }) {
  const { categories } = usePets() ?? {};
  const speciesOptions = categories?.length ? categories : ANIMALS;
  const [data, setData] = useState({
    name: pet?.name ?? "",
    animal: pet?.animalCategoryId ?? pet?.animal ?? "",
    breed: pet?.breed ?? "",
    gender: pet?.gender ?? "",
    birthDate: pet?.birthDate ?? "",
    weightKg: pet?.weightKg ?? "",
    vaccinated: pet?.vaccinated ?? false,
    notes: pet?.notes ?? "",
    photo: pet?.photo ?? "",
  });
  const [photoError, setPhotoError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [tried, setTried] = useState(false);
  const set = (changes) => setData((prev) => ({ ...prev, ...changes }));
  const selectedSpecies = speciesOptions.find((item) => item.id === data.animal);
  const selectedKind = iconKind(selectedSpecies);

  useEffect(() => {
    // capture + stopPropagation để Esc chỉ đóng form này, không đóng hộp thoại đặt lịch bên dưới
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const pickPhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPhotoError("Hãy chọn một file ảnh (JPG, PNG…).");
    if (file.size > 10 * 1024 * 1024) return setPhotoError("Ảnh quá lớn, hãy chọn ảnh dưới 10MB.");
    try {
      set({ photo: await toSquareDataUrl(file) });
      setPhotoError("");
    } catch {
      setPhotoError("Không đọc được ảnh này, hãy thử ảnh khác.");
    }
  };

  const weight = Number(data.weightKg);
  const errors = {
    name: !data.name.trim() ? "Nhập tên bé." : "",
    animal: !data.animal ? "Chọn loài của bé." : "",
    weightKg: !(weight > 0) ? "Nhập cân nặng lớn hơn 0." : weight > 100 ? "Cân nặng chưa hợp lý." : "",
    birthDate: data.birthDate && data.birthDate > today() ? "Ngày sinh không được ở tương lai." : "",
  };
  const invalid = Object.values(errors).some(Boolean);

  const submit = async (event) => {
    event.preventDefault();
    setTried(true);
    setSubmitError("");
    if (invalid) return;
    setSubmitting(true);
    try {
      await onSave({
        ...data,
        animalCategoryId: data.animal,
        name: data.name.trim(),
        breed: data.breed.trim(),
        notes: data.notes.trim(),
        weightKg: weight,
      });
    } catch (err) {
      setSubmitError(err?.message || "Không lưu được hồ sơ thú cưng.");
    } finally {
      setSubmitting(false);
    }
  };
  const show = (key) => (tried ? errors[key] : "");

  return (
    <div className="modal-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[#2a2338]/40 backdrop-blur-[3px] p-3 sm:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-pop relative flex max-h-[calc(100dvh-1.5rem)] min-h-0 w-full max-w-xl flex-col sm:max-h-[calc(100dvh-3rem)]">
        <button type="button" aria-label="Đóng" onClick={onClose} className="absolute -top-3 -right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full border-2 border-cocoa bg-white text-lg font-extrabold shadow-soft transition-transform hover:scale-110">
          ✕
        </button>
        <form onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-labelledby="pet-form-title" className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border-2 border-cocoa bg-white shadow-soft">
          <div className="shrink-0 border-b-2 border-cocoa bg-lilac px-6 py-5">
            <h2 id="pet-form-title" className="text-2xl font-extrabold">{pet ? `Sửa thông tin ${pet.name}` : "Thêm bé mới"}</h2>
            <p className="mt-1 text-sm text-cocoa/80">Thông tin này giúp bảo mẫu biết cách chăm bé đúng nhất.</p>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-5">
            <div className="flex items-center gap-4">
              <span className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-cocoa bg-cream">
                {data.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={data.photo} alt="Ảnh của bé" className="size-full object-cover" />
                ) : selectedKind === "cat" ? (
                  <Cat className="w-16" />
                ) : selectedKind === "dog" ? (
                  <Dog className="w-16" />
                ) : (
                  <Paw className="size-9 text-cocoa/40" />
                )}
              </span>
              <div>
                <p className="text-sm font-extrabold">Ảnh của bé</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <label className={`${button("white", "sm")} has-focus-visible:outline-3 has-focus-visible:outline-cocoa`}>
                    <input type="file" accept="image/*" onChange={pickPhoto} className="sr-only" />
                    {data.photo ? "Đổi ảnh" : "Chọn ảnh"}
                  </label>
                  {data.photo && (
                    <button type="button" onClick={() => set({ photo: "" })} className={button("danger", "sm")}>
                      Xoá ảnh
                    </button>
                  )}
                </div>
                <p className={`mt-1.5 text-sm ${photoError ? "font-bold text-alert" : "text-cocoa/65"}`}>{photoError || "Không bắt buộc. Ảnh được tự cắt vuông."}</p>
              </div>
            </div>

            <Field label="Tên bé" value={data.name} onChange={(e) => set({ name: e.target.value })} maxLength={40} placeholder="Ví dụ: Mochi" error={show("name")} />

            <div>
              <p className="mb-1.5 pl-1 text-sm font-extrabold">Loài</p>
              <div role="radiogroup" aria-label="Loài" className="flex flex-wrap gap-2">
                {speciesOptions.map((item) => (
                  <label key={item.id} className={pill}>
                    <input type="radio" name="animal" value={item.id} checked={data.animal === item.id} onChange={() => set({ animal: item.id })} className="sr-only" />
                    {item.name}
                  </label>
                ))}
              </div>
              {show("animal") && <p className="mt-1.5 pl-1 text-sm font-bold text-alert">{show("animal")}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Giống (không bắt buộc)" value={data.breed} onChange={(e) => set({ breed: e.target.value })} maxLength={40} placeholder="Corgi, Anh lông ngắn…" />
              <div>
                <p className="mb-1.5 pl-1 text-sm font-extrabold">Giới tính</p>
                <div role="radiogroup" aria-label="Giới tính" className="flex gap-2 pt-1">
                  {[["male", "Đực"], ["female", "Cái"]].map(([id, label]) => (
                    <label key={id} className={pill}>
                      <input type="radio" name="gender" value={id} checked={data.gender === id} onChange={() => set({ gender: id })} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ngày sinh (không bắt buộc)" type="date" max={today()} value={data.birthDate} onChange={(e) => set({ birthDate: e.target.value })} error={show("birthDate")} />
              <Field label="Cân nặng" type="number" min="0.1" step="0.1" value={data.weightKg} onChange={(e) => set({ weightKg: e.target.value })} suffix={<span className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-sm font-bold text-cocoa/60">kg</span>} error={show("weightKg")} />
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-cocoa/15 px-4 py-3 font-bold">
              <input type="checkbox" checked={data.vaccinated} onChange={(e) => set({ vaccinated: e.target.checked })} className="size-5 accent-pink" />
              Bé đã tiêm phòng đầy đủ
            </label>

            <label className="block">
              <span className="mb-1.5 block pl-1 text-sm font-extrabold">Ghi chú sức khoẻ, thói quen (không bắt buộc)</span>
              <textarea rows={3} value={data.notes} onChange={(e) => set({ notes: e.target.value })} maxLength={300} placeholder="Dị ứng, thuốc đang dùng, ăn kiêng, tính nhút nhát…" className={area} />
            </label>
          </div>

          <div className="shrink-0 border-t-2 border-cocoa/15 px-6 py-4">
            {submitError && (
              <p role="alert" className="mb-3 rounded-2xl border-2 border-alert bg-alert/10 px-4 py-2 text-sm font-bold text-alert">
                {submitError}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={onClose} disabled={submitting} className={button("white", "sm")}>Để sau</button>
              <button type="submit" disabled={submitting} className={button("pink", "sm")}>
                {submitting ? "Đang lưu..." : pet ? "Lưu thay đổi" : "Thêm bé"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
