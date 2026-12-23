import Link from "next/link";
import { CatFace, DogFace } from "@/components/art/Mascots";
import Icon from "@/components/ui/Icon";
import PetPhoto from "./PetPhoto";

// Màu nhận diện từng loại dịch vụ (viên nhãn dịch vụ)
export const SERVICE_TONE = { BOARDING: "bg-peach", WALKING: "bg-mint", GROOMING: "bg-lilac", DROP_IN: "bg-pink" };

export const ANIMAL_LABELS = { cat: "Mèo", dog: "Chó" };

// Nút của dashboard: không viền, phân biệt bằng màu nền
const BTN_BASE = "inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-sm font-extrabold whitespace-nowrap transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50";
export const btn = (tone = "primary") =>
  `${BTN_BASE} ${
    {
      primary: "bg-grape text-white hover:bg-[#4b3790]",
      soft: "bg-lilac/70 text-grape hover:bg-lilac",
      plain: "bg-cream text-cocoa hover:bg-[#f5e9da]",
      danger: "bg-[#fde4e1] text-alert hover:bg-[#fbd3ce]",
      outline: "border border-cocoa/25 bg-white text-cocoa hover:border-cocoa/45 hover:bg-cream",
    }[tone]
  }`;

// "Còn 4 giờ 50 phút" / "Còn 45 phút" / "Đã quá hạn"
export function timeLeft(iso, now) {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60000);
  if (minutes <= 0) return "Đã quá hạn";
  if (minutes < 60) return `Còn ${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  return `Còn ${hours} giờ${minutes % 60 ? ` ${minutes % 60} phút` : ""}`;
}

// Khối của trang tổng quan: thẻ trắng bo 24px, bóng mềm, không kẻ viền.
// Tiêu đề: icon trên nền màu nhạt + tên + số đếm + nút "Xem tất cả"
export function Panel({ title, icon, tone = "bg-lilac", count, href, linkLabel = "Xem tất cả", subtitle, id, children }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="rounded-[24px] bg-white p-5 shadow-soft sm:p-6">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${tone}`}>
            <Icon name={icon} className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 id={id ? `${id}-title` : undefined} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-lg leading-tight font-bold sm:text-xl">
              <span>{title}</span>
              {count > 0 && <span className="grid min-w-6 shrink-0 place-items-center rounded-full bg-alert px-1.5 text-xs leading-6 font-extrabold text-white">{count}</span>}
            </h2>
            {subtitle && <p className="truncate text-sm text-cocoa/80">{subtitle}</p>}
          </div>
        </div>
        {href && (
          <Link href={href} aria-label={linkLabel} className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1.5 text-sm font-extrabold whitespace-nowrap text-grape transition-colors hover:bg-lilac/50 sm:px-3">
            {/* Điện thoại: chỉ hiện mũi tên để tiêu đề đủ chỗ */}
            <span className="hidden sm:inline">{linkLabel}</span>
            <Icon name="arrow" className="size-4" />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

// Trạng thái trống: mèo ngủ + lời nhắn + nút (nếu có)
export function PanelEmpty({ title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-[20px] bg-cream px-4 py-6 text-center">
      <CatFace sleepy fur="#dcd0ff" className="w-20" />
      {title && <p className="font-display text-lg font-bold">{title}</p>}
      <p className="max-w-xs text-sm text-cocoa/80">{children}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

// Ảnh đại diện thú cưng: ảnh thật của bé (photo) nếu có, không có hoặc lỗi thì dùng mặt mèo / chó vẽ sẵn.
// TODO (nối backend): photo = ảnh bé khách đã tải lên (identity-pet-service)
export function PetFace({ animal, photo, name, className = "size-12" }) {
  if (photo) return <PetPhoto animal={animal} photo={photo} name={name} className={className} />;
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${animal === "cat" ? "bg-peach" : "bg-lilac"} ${className}`}>
      {animal === "cat" ? <CatFace className="w-[80%]" fur="#ffd3b6" /> : <DogFace className="w-[80%]" />}
    </span>
  );
}

// Viên nhãn tên dịch vụ, tô màu theo loại
export function ServiceChip({ type, label }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap ${SERVICE_TONE[type] ?? "bg-cream"}`}>{label}</span>;
}

// Cặp nhãn – giá trị trong hộp thoại chi tiết
export function DetailRow({ icon, label, children }) {
  return (
    <div className="flex gap-3 py-2">
      <Icon name={icon} className="mt-0.5 size-5 shrink-0 text-grape" />
      <div className="min-w-0">
        <p className="text-xs font-bold text-cocoa/80">{label}</p>
        <div className="font-bold">{children}</div>
      </div>
    </div>
  );
}
