"use client";

import { useEffect, useState } from "react";
import { PawLoader } from "@/components/ui/States";
import { getSitterPricing, PLATFORM_FEE_RATE, saveSitterPricing } from "@/lib/api/sitterPricingApi";
import { useSession } from "@/lib/session";
import { useSitterPricing } from "@/lib/useSitterPricing";
import { btn } from "../../_components/overview/shared";
import { DataState, HeaderStat, Notice, PageHeader } from "../../_components/ui";
import { CustomerPreview, PricingTips } from "./PricingAside";
import ServicePriceCard from "./ServicePriceCard";

// Trang Bảng giá của bảo mẫu: giá riêng cho từng cặp dịch vụ + loài
export default function SitterPricing() {
  const { user } = useSession();
  const { status, data, reload } = useSitterPricing();
  if (!user) return <PawLoader label="Đang tải bảng giá…" />;
  return (
    <DataState status={status} reload={reload} label="Đang tải bảng giá…">
      <PricingBoard sitterId={user.id} initial={data} />
    </DataState>
  );
}

function validate(services) {
  const errors = {};
  services.forEach((service) => {
    if (!service.isActive) return;
    const active = service.rates.filter((rate) => rate.isActive);
    if (!active.length) errors[service.serviceType] = "Đang mở dịch vụ này thì cần nhận ít nhất 1 loài, hoặc tạm ngưng dịch vụ.";
    active.forEach((rate) => {
      const price = Number(rate.basePrice);
      const found = {};
      if (!(price >= 10000 && price <= 5000000)) found.basePrice = "Giá từ 10.000đ đến 5.000.000đ.";
      else if (price % 1000) found.basePrice = "Giá làm tròn đến nghìn đồng.";
      // Khớp giới hạn của backend
      if (service.serviceType !== "BOARDING" && !(rate.durationMinutes >= 15 && rate.durationMinutes <= 480)) found.durationMinutes = "Từ 15 đến 480 phút.";
      if (rate.maxPetWeightKg === 0) found.maxPetWeightKg = "Cân nặng phải lớn hơn 0.";
      if (Object.keys(found).length) errors[rate.key] = found;
    });
  });
  return errors;
}

function PricingBoard({ sitterId, initial }) {
  // saved: bản đã lưu; draft: bản đang sửa. Chỉ lưu khi bấm "Lưu bảng giá".
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ message: "" });
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const updateService = (type, changes) => {
    setDraft((prev) => prev.map((service) => (service.serviceType === type ? { ...service, ...changes } : service)));
    setNotice({ message: "" });
  };

  const save = async () => {
    const next = validate(draft);
    setErrors(next);
    if (Object.keys(next).length) {
      setNotice({ message: "Còn chỗ chưa đúng, xem các dòng chữ đỏ nhé.", tone: "error" });
      return;
    }
    setSaving(true);
    try {
      await saveSitterPricing(saved, draft);
      const fresh = await getSitterPricing(sitterId);
      setSaved(fresh);
      setDraft(fresh);
      setNotice({ message: "Đã lưu bảng giá. Khách sẽ thấy giá mới ngay." });
    } catch (err) {
      // Các dòng được lưu lần lượt nên có thể đã lưu một phần: lấy lại bản trên máy chủ để lần lưu sau không tạo trùng
      const fresh = await getSitterPricing(sitterId).catch(() => null);
      if (fresh) {
        const ids = Object.fromEntries(fresh.flatMap((service) => service.rates).map((rate) => [rate.key, rate.id]));
        setSaved(fresh);
        setDraft(draft.map((service) => ({ ...service, rates: service.rates.map((rate) => ({ ...rate, id: ids[rate.key] ?? null })) })));
      }
      setNotice({ message: `Chưa lưu được hết bảng giá. ${err.message}`, tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  const activeServices = draft.filter((service) => service.isActive).length;
  const activeRates = draft.flatMap((service) => (service.isActive ? service.rates.filter((rate) => rate.isActive) : []));

  return (
    <div className="space-y-5 pb-4">
      <PageHeader icon="tag" title="Bảng giá của tôi" description="Bật dịch vụ bạn nhận, chọn loài và đặt giá, rồi bấm Lưu bảng giá. Khách thấy đúng giá này khi đặt lịch.">
        <ul aria-label="Tóm tắt bảng giá" className="grid gap-3 sm:grid-cols-2">
          <HeaderStat icon="check" tone="bg-mint" value={`${activeServices}/${draft.length}`} label="Dịch vụ đang bật" />
          <HeaderStat icon="tag" tone="bg-peach" value={activeRates.length} label="Mức giá đang bật" />
        </ul>
      </PageHeader>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-5">
          {draft.map((service) => (
            <ServicePriceCard key={service.serviceType} service={service} feeRate={PLATFORM_FEE_RATE} errors={errors} onChange={(changes) => updateService(service.serviceType, changes)} />
          ))}
        </div>
        <aside className="min-w-0" aria-label="Xem trước và mẹo đặt giá">
          <div className="space-y-5 xl:sticky xl:top-24">
            <CustomerPreview services={draft} />
            <PricingTips feeRate={PLATFORM_FEE_RATE} />
          </div>
        </aside>
      </div>

      {(dirty || notice.message) && (
        <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white p-3 pl-5 shadow-[0_8px_30px_rgb(73_54_47/0.18)]">
          {dirty ? <p className="text-sm font-bold">Bạn có thay đổi chưa lưu</p> : <Notice {...notice} />}
          {dirty && (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setDraft(saved);
                  setErrors({});
                  setNotice({ message: "" });
                }}
                className={btn("outline")}
              >
                Hủy thay đổi
              </button>
              <button type="button" onClick={save} disabled={saving} className={btn("primary")}>{saving ? "Đang lưu…" : "Lưu bảng giá"}</button>
            </div>
          )}
          {dirty && notice.tone === "error" && <div className="basis-full"><Notice {...notice} /></div>}
        </div>
      )}
    </div>
  );
}
