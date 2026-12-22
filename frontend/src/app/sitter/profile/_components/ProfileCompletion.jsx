import Icon from "@/components/ui/Icon";
import { SectionTitle, SURFACE } from "../../_components/ui";

// Các mục tính mức hoàn thiện hồ sơ
export function completionItems({ profile, kyc, photos, services, phone }) {
  const approved = photos.filter((photo) => photo.status === "APPROVED").length;
  return [
    { label: "Ảnh đại diện", done: Boolean(profile.avatar), href: "#personal" },
    { label: "Ảnh bìa", done: Boolean(profile.cover), href: "#personal" },
    { label: "Thông tin cá nhân", done: Boolean(phone && profile.birthday && profile.addressDetail), href: "#personal" },
    { label: "Giới thiệu bản thân", done: (profile.bio ?? "").trim().length >= 30, href: "#about" },
    { label: "Xác minh danh tính", done: kyc.status === "VERIFIED", href: "#kyc" },
    { label: "Ảnh không gian lưu trú", done: approved >= 3 && !photos.some((photo) => photo.status === "REJECTED"), href: "#photos", hint: "Chụp lại ảnh bị từ chối" },
    { label: "Bảng giá dịch vụ", done: services.some((item) => item.isActive), href: "#services" },
  ];
}

// Thẻ mức hoàn thiện hồ sơ: thanh tiến độ + các mục còn thiếu
export default function ProfileCompletion({ items }) {
  const done = items.filter((item) => item.done).length;
  const percent = Math.round((done / items.length) * 100);
  return (
    <section aria-labelledby="completion-title" className={SURFACE}>
      <SectionTitle id="completion-title" icon="zap" tone="bg-peach" title="Mức hoàn thiện hồ sơ" subtitle={percent === 100 ? "Hồ sơ của bạn đã đầy đủ!" : `Còn ${items.length - done} mục cần bổ sung`} />
      <div className="flex items-center gap-3">
        <span className="h-3 flex-1 overflow-hidden rounded-full bg-cream" role="progressbar" aria-label="Mức hoàn thiện hồ sơ" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <span className="block h-full rounded-full bg-grape transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </span>
        <span className="font-display text-xl font-extrabold text-grape">{percent}%</span>
      </div>
      <ul className="mt-4 space-y-1">
        {items.map((item) => (
          <li key={item.label}>
            <a href={item.href} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm transition hover:bg-cream">
              <span className={`grid size-6 shrink-0 place-items-center rounded-full ${item.done ? "bg-mint text-[#2f5d27]" : "bg-[#fde4e1] text-alert"}`}>
                <Icon name={item.done ? "check" : "alert"} className="size-3.5" />
              </span>
              <span className={`min-w-0 flex-1 ${item.done ? "text-cocoa/80" : "font-bold"}`}>
                {item.label}
                {!item.done && item.hint && <span className="block text-xs font-normal text-cocoa/75">{item.hint}</span>}
              </span>
              {!item.done && <span className="shrink-0 text-xs font-extrabold text-grape">Bổ sung</span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
