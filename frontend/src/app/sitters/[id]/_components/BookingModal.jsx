"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AddressSelects from "@/components/ui/AddressSelects";
import Field from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import PetFormModal from "@/components/pets/PetFormModal";
import { ANIMALS, formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS, SERVICE_UNITS } from "@/lib/mock/sitters";
import { useOrders } from "@/lib/orders";
import { usePets } from "@/lib/pets";
import { useSession } from "@/lib/session";

// Dịch vụ làm tại nhà khách cần địa chỉ (serviceLocation = CUSTOMER_HOME), còn lại làm tại nhà bảo mẫu (SITTER_HOME)
const AT_CUSTOMER_HOME = ["WALKING", "DROP_IN"];
const today = () => new Date().toLocaleDateString("sv-SE");
const dayOf = (value) => new Date(`${value}T00:00:00`);
const addDays = (value, days) => {
  const date = dayOf(value);
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("sv-SE");
};
const shortDays = (dates) => dates.map((date) => `${date.slice(8, 10)}/${date.slice(5, 7)}`).join(", ");
const emptyLine = (home = {}) => ({
  on: false,
  date: "",
  endDate: "",
  time: "09:00",
  units: 1,
  pets: [],
  address: home.address ?? "",
  ward: home.ward ?? "",
  province: home.province ?? "",
});

const toIsoWithOffset = (dateStr, timeStr = "09:00") => {
  const safeTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : "09:00";
  return new Date(`${dateStr}T${safeTime}:00+07:00`).toISOString();
};

export default function BookingModal({ sitter, initialType, onClose }) {
  const { user } = useSession();
  const { pets, categories, addPet } = usePets();
  const { createOrder } = useOrders();

  const home = { address: user?.address, ward: user?.ward, province: user?.province };
  const types = useMemo(
    () => Object.keys(SERVICE_LABELS).filter((t) => sitter.services.some((s) => s.type === t)),
    [sitter],
  );
  const [lines, setLines] = useState(() =>
    Object.fromEntries(types.map((t) => [t, { ...emptyLine(home), on: t === initialType }])),
  );
  const [customerPhone, setCustomerPhone] = useState(user?.phone ?? "");
  const [customerNote, setCustomerNote] = useState("");
  const [createdOrder, setCreatedOrder] = useState(null);
  const [addingFor, setAddingFor] = useState(null);
  const [tried, setTried] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const minDate = useMemo(today, []);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const animalName = (id, fallbackName = "") =>
    fallbackName ||
    categories.find((a) => a.id === id)?.name ||
    sitter.services.find((s) => s.animal === id)?.animalName ||
    ANIMALS.find((a) => a.id === id)?.name ||
    id;

  const patch = (type, changes) => setLines((prev) => ({ ...prev, [type]: { ...prev[type], ...changes } }));
  const serviceOf = (type, animal) => sitter.services.find((s) => s.type === type && s.animal === animal);
  const eligible = (type, pet) => sitter.services.some((s) => s.type === type && s.animal === (pet.animalCategoryId || pet.animal));

  // Lưu trú và tắm dùng chỗ tại nhà bảo mẫu (boarding), dắt dạo và ghé thăm dùng ca đến nhà (visit).
  // Các dịch vụ cùng ngày trong đơn dùng chung sức chứa nên cộng dồn vào used. Backend kiểm tra lại lần nữa khi gửi.
  const used = {};
  const scheduleErrors = (type, line, units) => {
    if (!sitter.schedules) return []; // không tải được lịch thì để backend kiểm tra
    const slot = AT_CUSTOMER_HOME.includes(type) ? "visit" : "boarding";
    const closed = [];
    const full = [];
    for (let i = 0; i < units; i += 1) {
      const date = addDays(line.date, i); // không tính ngày đón
      const schedule = sitter.schedules.find((item) => item.workDate === date);
      if (!schedule?.isAvailable) {
        closed.push(date);
        continue;
      }
      const key = `${date}-${slot}`;
      used[key] = (used[key] ?? 0) + Math.max(1, line.pets.length);
      if (schedule[`${slot}Booked`] + used[key] > schedule[`${slot}Capacity`]) full.push(date);
    }
    return [
      closed.length > 0 && `${sitter.name} không nhận đơn ngày ${shortDays(closed)}. Hãy chọn ngày khác.`,
      full.length > 0 && `${sitter.name} không còn đủ chỗ ngày ${shortDays(full)}.`,
    ].filter(Boolean);
  };

  // Tính số đêm/lượt, thành tiền và lỗi cho từng dịch vụ đang chọn
  const computed = types.map((type) => {
    const line = lines[type];
    const errors = [];
    let units = 0;
    let dayErrors = [];
    if (line.on) {
      if (!line.date) errors.push(type === "BOARDING" ? "Chọn ngày gửi." : "Chọn ngày thực hiện.");
      else if (line.date < minDate) errors.push("Ngày không được ở quá khứ.");

      const startMs = line.date ? new Date(`${line.date}T${type === "BOARDING" ? "09:00" : line.time || "09:00"}:00+07:00`).getTime() : 0;
      if (line.date && !errors.length && startMs - Date.now() < 3 * 3600 * 1000) {
        errors.push("Hãy đặt trước giờ bắt đầu ít nhất 3 giờ.");
      }

      if (type === "BOARDING") {
        if (!line.endDate) errors.push("Chọn ngày đón.");
        else if (line.date && line.endDate <= line.date) errors.push("Ngày đón phải sau ngày gửi.");
        else if (line.date) units = Math.round((dayOf(line.endDate) - dayOf(line.date)) / 86400000);
      } else {
        // DB CHECK chk_booking_details_dates_units bắt buộc dịch vụ khác BOARDING có units = 1 và end_date = start_date
        units = 1;
      }

      if (line.date >= minDate && units > 0) dayErrors = scheduleErrors(type, line, units);
      errors.push(...dayErrors);

      if (line.pets.length === 0) errors.push("Chọn ít nhất một bé.");
      if (AT_CUSTOMER_HOME.includes(type) && (!line.address.trim() || !line.ward?.trim() || !line.province?.trim())) {
        errors.push("Nhập đủ địa chỉ nhà bạn.");
      }
    }
    const petLines = line.pets
      .map((id) => {
        const pet = pets.find((p) => p.id === id);
        const service = pet && serviceOf(type, pet.animalCategoryId || pet.animal);
        return service ? { pet, serviceId: service.id, unitPrice: service.price } : null;
      })
      .filter(Boolean);
    const subtotal = errors.length ? 0 : petLines.reduce((sum, item) => sum + item.unitPrice * units, 0);
    return { type, line, errors, dayErrors, units, petLines, subtotal };
  });

  const chosen = computed.filter((c) => c.line.on);
  const total = chosen.reduce((sum, c) => sum + c.subtotal, 0);
  const hasError = chosen.some((c) => c.errors.length > 0);
  const petCount = new Set(chosen.flatMap((c) => c.petLines.map((p) => p.pet.id))).size;
  const phoneError = tried && !customerPhone.trim() ? "Nhập số điện thoại liên hệ." : "";
  // Hiện ngay trên nút gửi, vì lỗi trong form có thể nằm ngoài phần đang nhìn thấy
  const formError = tried ? (chosen.length === 0 ? "Hãy chọn ít nhất một dịch vụ." : chosen.flatMap((c) => c.errors)[0] || phoneError) : "";

  const savePet = async (data) => {
    const pet = await addPet(data);
    if (addingFor && eligible(addingFor, pet)) {
      patch(addingFor, { pets: [...lines[addingFor].pets, pet.id] });
    }
    setAddingFor(null);
  };

  const submit = async () => {
    setTried(true);
    setSubmitError("");
    if (chosen.length === 0 || hasError || !customerPhone.trim()) return;

    const payload = {
      customerName: user?.fullName || user?.name || "Khách hàng",
      customerPhone: customerPhone.trim(),
      sitterId: sitter.id,
      customerNote: customerNote.trim() || null,
      details: chosen.map((c) => {
        const isBoarding = c.type === "BOARDING";
        const startTime = isBoarding ? "09:00" : c.line.time || "09:00";
        const serviceStartAt = toIsoWithOffset(c.line.date, startTime);
        let serviceEndAt;
        if (isBoarding) {
          serviceEndAt = toIsoWithOffset(c.line.endDate, "17:00");
        } else {
          // Cùng ngày startDate và sau serviceStartAt 1 giờ
          const endMs = new Date(serviceStartAt).getTime() + 60 * 60 * 1000;
          const endDate = new Date(endMs);
          const sameDayEnd = toIsoWithOffset(c.line.date, "23:59");
          serviceEndAt = endDate.getTime() <= new Date(sameDayEnd).getTime() ? endDate.toISOString() : sameDayEnd;
        }
        return {
          serviceType: c.type,
          serviceAddress: AT_CUSTOMER_HOME.includes(c.type) ? c.line.address.trim() : null,
          serviceWard: AT_CUSTOMER_HOME.includes(c.type) ? c.line.ward.trim() : null,
          serviceProvince: AT_CUSTOMER_HOME.includes(c.type) ? c.line.province.trim() : null,
          addressNote: null,
          serviceStartAt,
          serviceEndAt,
          pets: c.petLines.map((p) => ({
            petId: p.pet.id,
            sitterServiceId: p.serviceId,
            specialCareInstruction: p.pet.notes || null,
          })),
        };
      }),
    };

    setSubmitting(true);
    try {
      const order = await createOrder(payload);
      setCreatedOrder(order);
    } catch (err) {
      setSubmitError(err?.message || "Không gửi được yêu cầu đặt lịch. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#2a2338]/40 backdrop-blur-[3px] p-3 sm:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
        <div className="modal-pop relative flex max-h-[calc(100dvh-1.5rem)] min-h-0 w-full max-w-3xl flex-col sm:max-h-[calc(100dvh-3rem)]">
          <button type="button" aria-label="Đóng" onClick={onClose} className="absolute -top-3 -right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full border-2 border-cocoa bg-white text-lg font-extrabold shadow-soft transition-transform hover:scale-110">
            ✕
          </button>
          <div role="dialog" aria-modal="true" aria-labelledby="booking-title" className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border-2 border-cocoa bg-white shadow-soft" onScroll={(event) => { event.currentTarget.scrollTop = 0; }}>
            <div className="relative shrink-0 border-b-2 border-cocoa bg-peach px-6 py-5 sm:px-8">
              <h2 id="booking-title" className="text-2xl font-extrabold sm:text-3xl">
                {initialType ? `${SERVICE_LABELS[initialType]} với ${sitter.name}` : `Đặt lịch với ${sitter.name}`}
              </h2>
              <p className="mt-1 text-sm text-cocoa/80">Điền ngày giờ và chọn bé tham gia. Cần thêm dịch vụ khác thì thêm ở cuối form, vẫn tính chung một đơn.</p>
            </div>

            {createdOrder ? (
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-10 text-center sm:px-8">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-green-500 text-white">
                  <Icon name="check" className="size-9" />
                </span>
                <h3 className="mt-4 text-2xl font-extrabold">Đã gửi yêu cầu đặt lịch!</h3>
                <p className="mt-1 text-sm font-bold text-cocoa/70">Mã đơn: {createdOrder.bookingCode}</p>
                <p className="mx-auto mt-2 max-w-md text-cocoa/75">
                  {sitter.name} sẽ xem và phản hồi. Khi bảo mẫu chấp nhận, chỗ của bạn được giữ để bạn thanh toán qua VNPay.
                </p>
                <p className="mt-4 font-display text-xl font-extrabold">Tổng tạm tính: {formatVnd(createdOrder.total)}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href={`/orders/${createdOrder.id}`} className={button("pink")}>
                    Xem đơn của tôi
                  </Link>
                  <button type="button" onClick={onClose} className={button("white")}>
                    Xong
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8">
                  {types.filter((t) => lines[t].on).map((type) => {
                    const c = computed.find((item) => item.type === type);
                    const { line } = c;
                    const shownErrors = tried ? c.errors : c.dayErrors; // ngày không nhận thì báo ngay khi vừa chọn
                    const acceptedLabels = [...new Set(sitter.services.filter((x) => x.type === type).map((x) => animalName(x.animal, x.animalName)))].join(", ");
                    return (
                      <fieldset key={type} className="rounded-[24px] border-2 border-cocoa bg-cream p-4 sm:p-5">
                        <legend className="sr-only">{SERVICE_LABELS[type]}</legend>
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-extrabold">{SERVICE_LABELS[type]}</h3>
                          <span className="text-sm text-cocoa/70">{AT_CUSTOMER_HOME.includes(type) ? "Tại nhà bạn" : "Tại nhà bảo mẫu"}</span>
                          {chosen.length > 1 && (
                            <button type="button" onClick={() => patch(type, { ...emptyLine(home), on: false })} className={`${button("danger", "sm")} ml-auto`}>
                              Bỏ dịch vụ này
                            </button>
                          )}
                        </div>

                        <div className="mt-4 space-y-4">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Field label={type === "BOARDING" ? "Ngày gửi" : "Ngày thực hiện"} type="date" min={minDate} value={line.date} onChange={(e) => patch(type, { date: e.target.value })} />
                            {type === "BOARDING" ? (
                              <Field label="Ngày đón" type="date" min={line.date || minDate} value={line.endDate} onChange={(e) => patch(type, { endDate: e.target.value })} hint={c.units ? `${c.units} đêm` : undefined} />
                            ) : (
                              <Field label="Giờ bắt đầu" type="time" value={line.time} onChange={(e) => patch(type, { time: e.target.value })} hint="1 lượt trong ngày" />
                            )}
                          </div>

                          <div>
                            <p className="mb-1.5 pl-1 text-sm font-extrabold">
                              Bé tham gia
                              <span className="ml-2 font-normal text-cocoa/70">{sitter.name} nhận: {acceptedLabels}</span>
                            </p>
                            <ul className="flex flex-wrap gap-2">
                              {pets.map((pet) => {
                                const ok = eligible(type, pet);
                                const checked = line.pets.includes(pet.id);
                                const species = animalName(pet.animalCategoryId || pet.animal, pet.animalName);
                                return (
                                  <li key={pet.id}>
                                    <label className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 font-bold ${ok ? "cursor-pointer" : "cursor-not-allowed opacity-45"} ${checked ? "border-cocoa bg-lilac" : "border-cocoa/20 bg-white"}`}>
                                      <input
                                        type="checkbox"
                                        disabled={!ok}
                                        checked={checked}
                                        onChange={() => patch(type, { pets: checked ? line.pets.filter((id) => id !== pet.id) : [...line.pets, pet.id] })}
                                        className="sr-only"
                                      />
                                      {pet.photo && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={pet.photo} alt="" className="-ml-2 size-7 rounded-full border border-cocoa object-cover" />
                                      )}
                                      {pet.name} <span className="text-sm font-normal">· {species}</span>
                                      {!ok && <span className="text-xs font-normal">(dịch vụ này chưa nhận {species.toLowerCase()})</span>}
                                    </label>
                                  </li>
                                );
                              })}
                              <li>
                                <button
                                  type="button"
                                  onClick={() => setAddingFor(type)}
                                  aria-label="Thêm bé khác"
                                  title="Thêm bé"
                                  className={`flex h-12 cursor-pointer items-center justify-center rounded-full border-2 border-dashed border-cocoa/40 bg-white text-xl font-extrabold hover:border-cocoa hover:bg-lilac ${pets.length === 0 ? "gap-2 px-5 text-base" : "w-12"}`}
                                >
                                  +{pets.length === 0 && <span>Thêm bé của bạn</span>}
                                </button>
                              </li>
                            </ul>

                            {pets.length === 0 && (
                              <p className="mt-2 rounded-2xl bg-white px-4 py-3 text-sm">Bạn chưa có bé nào. Hãy thêm bé để chọn cho dịch vụ này.</p>
                            )}
                          </div>

                          {AT_CUSTOMER_HOME.includes(type) && (
                            <div className="space-y-3">
                              <Field label="Địa chỉ nhà bạn" value={line.address} onChange={(e) => patch(type, { address: e.target.value })} placeholder="Số nhà, tên đường" />
                              <div className="grid gap-3 sm:grid-cols-2">
                                <AddressSelects province={line.province} ward={line.ward} onChange={(place) => patch(type, place)} />
                              </div>
                            </div>
                          )}

                          {shownErrors.length > 0 && (
                            <ul role="alert" className="space-y-1 text-sm font-bold text-alert">
                              {shownErrors.map((message) => <li key={message}>{message}</li>)}
                            </ul>
                          )}
                        </div>
                      </fieldset>
                    );
                  })}

                  <div className="grid gap-3 rounded-[24px] border-2 border-cocoa/15 bg-white p-4 sm:grid-cols-2">
                    <Field
                      label="Số điện thoại liên hệ"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0901234567"
                      error={phoneError}
                    />
                    <Field
                      label="Ghi chú cho bảo mẫu (không bắt buộc)"
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="Thói quen ăn uống, giờ giao bé…"
                    />
                  </div>

                  {types.some((t) => !lines[t].on) && (
                    <div className="rounded-[24px] border-2 border-dashed border-cocoa/25 p-4">
                      <p className="text-sm font-bold">Thêm dịch vụ khác của {sitter.name} vào cùng đơn</p>
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {types.filter((t) => !lines[t].on).map((t) => (
                          <li key={t}>
                            <button type="button" onClick={() => patch(t, { on: true })} className="cursor-pointer rounded-full border-2 border-cocoa/20 bg-white px-4 py-1.5 text-sm font-bold hover:border-cocoa hover:bg-lilac">
                              + {SERVICE_LABELS[t]}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                </div>

                <div className="shrink-0 border-t-2 border-cocoa/15 bg-white px-6 py-4 sm:px-8">
                  {(formError || submitError) && (
                    <p role="alert" className="mb-3 rounded-2xl border-2 border-alert bg-alert/10 px-4 py-3 text-sm font-bold text-alert">
                      {formError || submitError}
                    </p>
                  )}
                  {chosen.length > 0 && !hasError && (
                    <ul className="mb-3 space-y-1 text-sm">
                      {chosen.map((c) => (
                        <li key={c.type} className="flex justify-between gap-3">
                          <span>
                            {SERVICE_LABELS[c.type]} · {c.petLines.map((p) => p.pet.name).join(", ")} · {c.units} {SERVICE_UNITS[c.type]}
                          </span>
                          <span className="font-bold">{formatVnd(c.subtotal)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-display text-xl font-extrabold">
                      Tổng: {chosen.length > 0 && !hasError ? formatVnd(total) : "—"}
                      {petCount > 0 && <span className="ml-2 text-sm font-bold text-cocoa/70">{petCount} bé</span>}
                    </p>
                    <div className="flex gap-3">
                      <button type="button" onClick={onClose} disabled={submitting} className={button("white", "sm")}>
                        Để sau
                      </button>
                      <button type="button" onClick={submit} disabled={submitting} className={button("pink", "sm")}>
                        {submitting ? "Đang gửi..." : "Gửi yêu cầu"}
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-cocoa/65">Chưa thanh toán ở bước này. Bạn chỉ thanh toán sau khi bảo mẫu chấp nhận.</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {addingFor && <PetFormModal onSave={savePet} onClose={() => setAddingFor(null)} />}
    </>
  );
}
