"use client";

import { useEffect, useState } from "react";
import { PawLoader } from "@/components/ui/States";
import { saveSitterPricing, useSitterPricing } from "@/lib/api/sitterApi";
import { useSession } from "@/lib/session";
import { btn } from "../../_components/overview/shared";
import { DataState, HeaderStat, Notice, PageHeader } from "../../_components/ui";
import { marketLevel } from "./MarketRange";
import { CustomerPreview, PricingTips } from "./PricingAside";
import ServicePriceCard from "./ServicePriceCard";

// Trang Bảng giá của bảo mẫu: giá riêng cho từng cặp dịch vụ + loài
export default function SitterPricing() {
  const { user } = useSession();
  const { status, data, reload } = useSitterPricing();
  if (!user) return <PawLoader label="Đang tải bảng giá…" />;
  return (
    <DataState status={status} reload={reload} label="Đang tải bảng giá…">
      <PricingBoard data={data} />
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
      if (!(price >= 10000 && price <= 5000000)) errors[rate.id] = "Giá từ 10.000đ đến 5.000.000đ.";
      else if (price % 1000) errors[rate.id] = "Giá làm tròn đến nghìn đồng.";
    });
  });
  return errors;
}

function PricingBoard({ data }) {
  // saved: bản đã lưu; draft: bản đang sửa. Chỉ lưu khi bấm "Lưu bảng giá".
  const [saved, setSaved] = useState(data.services);
  const [draft, setDraft] = useState(data.services);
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
      setNotice({ message: "Còn giá chưa hợp lệ, xem các ô viền đỏ nhé.", tone: "error" });
      return;
    }
    setSaving(true);
    try {
      const result = await saveSitterPricing(draft);
      setSaved(result);
      setDraft(result);
      setNotice({ message: "Đã lưu bảng giá. Khách sẽ thấy giá mới ngay." });
    } catch {
      setNotice({ message: "Chưa lưu được bảng giá. Kiểm tra kết nối rồi thử lại nhé.", tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  const activeServices = draft.filter((service) => service.isActive).length;
  const activeRates = draft.flatMap((service) => (service.isActive ? service.rates.filter((rate) => rate.isActive) : []));
  const inRange = activeRates.filter((rate) => {
    const type = draft.find((service) => service.rates.includes(rate)).serviceType;
    return marketLevel(Number(rate.basePrice), data.market.ranges[`${type}-${rate.animal}`]) === "OK";
  }).length;

  return (
    <div className="space-y-5 pb-4">
      <PageHeader icon="tag" title="Bảng giá của tôi" description="Đặt giá riêng cho từng dịch vụ và loài thú cưng. Khách thấy đúng giá này khi đặt lịch.">
        <ul aria-label="Tóm tắt bảng giá" className="grid gap-3 sm:grid-cols-3">
          <HeaderStat icon="check" tone="bg-mint" value={`${activeServices}/${draft.length}`} label="Dịch vụ đang mở" />
          <HeaderStat icon="tag" tone="bg-peach" value={activeRates.length} label="Mức giá đang áp dụng" />
          <HeaderStat icon="trend" tone="bg-pink" value={`${inRange}/${activeRates.length}`} label={`Giá phổ biến ở ${data.market.area}`} />
        </ul>
      </PageHeader>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-5">
          {draft.map((service) => (
            <ServicePriceCard key={service.serviceType} service={service} market={data.market} feeRate={data.feeRate} errors={errors} onChange={(changes) => updateService(service.serviceType, changes)} />
          ))}
        </div>
        <aside className="min-w-0" aria-label="Xem trước và mẹo đặt giá">
          <div className="space-y-5 xl:sticky xl:top-24">
            <CustomerPreview services={draft} />
            <PricingTips feeRate={data.feeRate} />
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
