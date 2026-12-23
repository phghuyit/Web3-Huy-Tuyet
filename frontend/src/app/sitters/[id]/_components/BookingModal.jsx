"use client";

import { useEffect, useMemo, useState } from "react";
import Field from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import { ANIMALS, formatVnd } from "@/lib/mock/home";
import PetFormModal from "@/components/pets/PetFormModal";
import Link from "next/link";
import { useOrders } from "@/lib/orders";
import { usePets } from "@/lib/pets";
import { useSession } from "@/lib/session";
import { SERVICE_LABELS, SERVICE_UNITS } from "@/lib/mock/sitters";

// Dịch vụ làm tại nhà khách cần địa chỉ (serviceLocation = CUSTOMER_HOME), còn lại làm tại nhà bảo mẫu (SITTER_HOME)
const AT_CUSTOMER_HOME = ["WALKING", "DROP_IN"];
const animalName = (id) => ANIMALS.find((a) => a.id === id)?.name ?? id;
const today = () => new Date().toLocaleDateString("sv-SE");
const dayOf = (value) => new Date(`${value}T00:00:00`);
const emptyLine = (home = {}) => ({ on: false, date: "", endDate: "", time: "09:00", units: 1, pets: [], address: home.address ?? "", district: home.district ?? "", province: home.province ?? "" });

export default function BookingModal({ sitter, initialType, onClose }) {
  const { user } = useSession();
  const home = { address: user?.address, district: user?.district, province: user?.province }; // địa chỉ mặc định trong hồ sơ
  const types = useMemo(() => Object.keys(SERVICE_LABELS).filter((t) => sitter.services.some((s) => s.type === t)), [sitter]);
  const [lines, setLines] = useState(() => Object.fromEntries(types.map((t) => [t, { ...emptyLine(home), on: t === initialType }])));
  const { pets, addPet } = usePets();
  const { createOrder } = useOrders();
  const [createdId, setCreatedId] = useState(null);
  const [addingFor, setAddingFor] = useState(null); // dịch vụ đang thêm bé mới
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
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

  const patch = (type, changes) => setLines((prev) => ({ ...prev, [type]: { ...prev[type], ...changes } }));
  const priceOf = (type, animal) => sitter.services.find((s) => s.type === type && s.animal === animal)?.price ?? 0;
  const eligible = (type, pet) => sitter.services.some((s) => s.type === type && s.animal === pet.animal);

  // Tính số đêm/lượt, thành tiền và lỗi cho từng dịch vụ đang chọn
  const computed = types.map((type) => {
    const line = lines[type];
    const errors = [];
    let units = 0;
    if (line.on) {
      if (!line.date) errors.push(type === "BOARDING" ? "Chọn ngày gửi." : "Chọn ngày thực hiện.");
      else if (line.date < minDate) errors.push("Ngày không được ở quá khứ.");
      else if (sitter.offDays.includes(dayOf(line.date).getDay())) errors.push(`${sitter.name} nghỉ vào ngày này.`);
      // Cần đặt trước giờ bắt đầu ít nhất 3 giờ để bảo mẫu kịp phản hồi và khách kịp thanh toán
      if (line.date && !errors.length && new Date(`${line.date}T${type === "BOARDING" ? "09:00" : line.time || "09:00"}:00`).getTime() - Date.now() < 3 * 3600 * 1000) errors.push("Hãy đặt trước giờ bắt đầu ít nhất 3 giờ.");
      if (type === "BOARDING") {
        if (!line.endDate) errors.push("Chọn ngày đón.");
        else if (line.date && line.endDate <= line.date) errors.push("Ngày đón phải sau ngày gửi.");
        else if (line.date) units = Math.round((dayOf(line.endDate) - dayOf(line.date)) / 86400000);
      } else units = Math.max(1, Number(line.units) || 1);
      if (line.pets.length === 0) errors.push("Chọn ít nhất một bé.");
      if (AT_CUSTOMER_HOME.includes(type) && (!line.address.trim() || !line.district.trim() || !line.province.trim())) errors.push("Nhập đủ địa chỉ nhà bạn.");
    }
    const petLines = line.pets.map((id) => {
      const pet = pets.find((p) => p.id === id);
      return pet ? { pet, unitPrice: priceOf(type, pet.animal) } : null;
    }).filter(Boolean);
    const subtotal = errors.length ? 0 : petLines.reduce((sum, item) => sum + item.unitPrice * units, 0);
    return { type, line, errors, units, petLines, subtotal };
  });

  const chosen = computed.filter((c) => c.line.on);
  const total = chosen.reduce((sum, c) => sum + c.subtotal, 0);
  const hasError = chosen.some((c) => c.errors.length > 0);
  const petCount = new Set(chosen.flatMap((c) => c.petLines.map((p) => p.pet.id))).size;

  // Thêm bé ngay trong form đặt lịch; bé mới được chọn sẵn nếu bảo mẫu nhận loài đó
  const savePet = (data) => {
    const pet = addPet(data);
    if (addingFor && eligible(addingFor, pet)) patch(addingFor, { pets: [...lines[addingFor].pets, pet.id] });
    setAddingFor(null);
  };

  const submit = () => {
    setTried(true);
    if (chosen.length === 0 || hasError) return;
    // GIẢ LẬP: thực tế gọi API tạo đơn ở trạng thái PENDING_SITTER
    const order = createOrder({
      sitterId: sitter.id,
      sitterName: sitter.name,
      total,
      lines: chosen.map((c) => ({
        type: c.type,
        date: c.line.date,
        endDate: c.type === "BOARDING" ? c.line.endDate : undefined,
        time: c.type === "BOARDING" ? "09:00" : c.line.time,
        units: c.units,
        pets: c.petLines.map((p) => ({ id: p.pet.id, name: p.pet.name, animal: p.pet.animal, photo: p.pet.photo })),
        ...(AT_CUSTOMER_HOME.includes(c.type) ? { address: c.line.address.trim(), district: c.line.district.trim(), province: c.line.province.trim() } : {}),
        subtotal: c.subtotal,
      })),
    });
    setCreatedId(order.id);
    setSent(true);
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
          <h2 id="booking-title" className="text-2xl font-extrabold sm:text-3xl">{initialType ? `${SERVICE_LABELS[initialType]} với ${sitter.name}` : `Đặt lịch với ${sitter.name}`}</h2>
          <p className="mt-1 text-sm text-cocoa/80">Điền ngày giờ và chọn bé tham gia. Cần thêm dịch vụ khác thì thêm ở cuối form, vẫn tính chung một đơn.</p>
        </div>

        {sent ? (
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-10 text-center sm:px-8">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-green-500 text-white">
              <Icon name="check" className="size-9" />
            </span>
            <h3 className="mt-4 text-2xl font-extrabold">Đã gửi yêu cầu đặt lịch!</h3>
            <p className="mx-auto mt-2 max-w-md text-cocoa/75">
              {sitter.name} sẽ xem và phản hồi. Khi bảo mẫu chấp nhận, chỗ của bạn được giữ tối đa 12 giờ để bạn thanh toán qua VNPay (mỗi link có hiệu lực 15 phút).
            </p>
            <p className="mt-4 font-display text-xl font-extrabold">Tổng tạm tính: {formatVnd(total)}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={`/orders/${createdId}`} className={button("pink")}>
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
                const showErrors = tried && line.on && c.errors.length > 0;
                return (
                  <fieldset key={type} className={`rounded-[24px] border-2 p-4 sm:p-5 ${line.on ? "border-cocoa bg-cream" : "border-cocoa/15"}`}>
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

                    {line.on && (
                      <div className="mt-4 space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label={type === "BOARDING" ? "Ngày gửi" : "Ngày thực hiện"} type="date" min={minDate} value={line.date} onChange={(e) => patch(type, { date: e.target.value })} />
                          {type === "BOARDING" ? (
                            <Field label="Ngày đón" type="date" min={line.date || minDate} value={line.endDate} onChange={(e) => patch(type, { endDate: e.target.value })} hint={c.units ? `${c.units} đêm` : undefined} />
                          ) : (
                            <div className="grid grid-cols-2 gap-3">
                              <Field label="Giờ bắt đầu" type="time" value={line.time} onChange={(e) => patch(type, { time: e.target.value })} />
                              <Field label="Số lượt" type="number" min={1} max={10} value={line.units} onChange={(e) => patch(type, { units: e.target.value })} />
                            </div>
                          )}
                        </div>

                        <div>
                          <p className="mb-1.5 pl-1 text-sm font-extrabold">
                            Bé tham gia
                            <span className="ml-2 font-normal text-cocoa/70">{sitter.name} nhận: {[...new Set(sitter.services.filter((x) => x.type === type).map((x) => animalName(x.animal)))].join(", ")}</span>
                          </p>
                          <ul className="flex flex-wrap gap-2">
                            {pets.map((pet) => {
                              const ok = eligible(type, pet);
                              const checked = line.pets.includes(pet.id);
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
                                    {pet.name} <span className="text-sm font-normal">· {animalName(pet.animal)}</span>
                                    {!ok && <span className="text-xs font-normal">(dịch vụ này chưa nhận {animalName(pet.animal).toLowerCase()})</span>}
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
                            <p className="rounded-2xl bg-white px-4 py-3 text-sm">Bạn chưa có bé nào. Hãy thêm bé để chọn cho dịch vụ này.</p>
                          )}
                        </div>

                        {AT_CUSTOMER_HOME.includes(type) && (
                          <div className="space-y-3">
                            <Field label="Địa chỉ nhà bạn" value={line.address} onChange={(e) => patch(type, { address: e.target.value })} placeholder="Số nhà, tên đường" />
                            <div className="grid gap-3 sm:grid-cols-2">
                              <Field label="Quận / Huyện" value={line.district} onChange={(e) => patch(type, { district: e.target.value })} />
                              <Field label="Tỉnh / Thành phố" value={line.province} onChange={(e) => patch(type, { province: e.target.value })} />
                            </div>
                          </div>
                        )}

                        {showErrors && (
                          <ul role="alert" className="space-y-1 text-sm font-bold text-alert">
                            {c.errors.map((message) => <li key={message}>{message}</li>)}
                          </ul>
                        )}
                      </div>
                    )}
                  </fieldset>
                );
              })}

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

              {tried && chosen.length === 0 && <p role="alert" className="text-sm font-bold text-alert">Hãy chọn ít nhất một dịch vụ.</p>}
            </div>

            <div className="shrink-0 border-t-2 border-cocoa/15 bg-white px-6 py-4 sm:px-8">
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
                  <button type="button" onClick={onClose} className={button("white", "sm")}>
                    Để sau
                  </button>
                  <button type="button" onClick={submit} className={button("pink", "sm")}>
                    Gửi yêu cầu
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
