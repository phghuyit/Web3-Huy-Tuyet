import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS, SERVICE_UNITS } from "@/lib/mock/sitters";
import { btn, SERVICE_TONE } from "../../_components/overview/shared";
import { DataState, SectionTitle, SURFACE } from "../../_components/ui";
import { SERVICE_ICONS } from "../../pricing/_components/ServicePriceCard";

// Dịch vụ đang nhận, chỉ để xem. Bật / tắt và sửa giá ở trang Bảng giá.
export default function ServicesPricing({ pricing }) {
  const active = (pricing.data ?? []).filter((service) => service.isActive);
  return (
    <section id="services" aria-labelledby="services-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle
        id="services-title"
        icon="tag"
        tone="bg-lilac"
        title="Dịch vụ & bảng giá"
        subtitle="Khách thấy giá này khi đặt lịch"
        action={
          <Link href="/sitter/pricing" className={btn("soft")}>
            <Icon name="edit" className="size-4" />
            Cập nhật giá
          </Link>
        }
      />
      <DataState status={pricing.status} reload={pricing.reload} label="Đang tải bảng giá…">
        {active.length === 0 ? (
          <p className="rounded-2xl bg-[#fde4e1] px-4 py-3 text-sm font-bold text-alert">Bạn chưa bật dịch vụ nào nên khách chưa đặt được. Bấm Cập nhật giá để đăng ký.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {active.map(({ serviceType, rates }) => (
              <li key={serviceType} className="rounded-[20px] bg-cream/70 p-4">
                <div className="flex items-center gap-3">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${SERVICE_TONE[serviceType]}`}>
                    <Icon name={SERVICE_ICONS[serviceType]} className="size-5" />
                  </span>
                  <p className="font-extrabold">{SERVICE_LABELS[serviceType]}</p>
                </div>
                <ul className="mt-3 space-y-1 text-sm">
                  {rates.filter((rate) => rate.isActive).map((rate) => (
                    <li key={rate.key} className="flex justify-between gap-3">
                      <span>{rate.animalName}</span>
                      <span className="font-extrabold text-grape">{formatVnd(rate.basePrice)}/{SERVICE_UNITS[serviceType]}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </section>
  );
}
