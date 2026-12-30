import Icon from "@/components/ui/Icon";
import Photo, { initials } from "@/components/ui/Photo";
import { btn } from "../../_components/overview/shared";
import { placeText } from "@/lib/address";

// Đầu hồ sơ: ảnh bìa, ảnh đại diện, tên, khu vực, điểm đánh giá, kinh nghiệm, huy hiệu xác minh
export default function ProfileCover({ name, profile, verified, onEdit }) {
  return (
    <section aria-labelledby="profile-name" className="overflow-hidden rounded-[24px] bg-white shadow-soft">
      <div className="relative h-40 sm:h-56">
        <Photo src={profile.cover} alt="Ảnh bìa: không gian chăm sóc thú cưng" loading="eager" tone="bg-lilac text-grape" className="size-full" />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/35 to-transparent" />
      </div>
      <div className="relative px-5 pb-5 sm:px-8 sm:pb-7">
        <div className="-mt-12 flex flex-wrap items-end justify-between gap-4 sm:-mt-14">
          <Photo src={profile.avatar} alt={`Ảnh đại diện của ${name}`} loading="eager" fallbackText={initials(name)} className="size-24 rounded-full border-4 border-white bg-white shadow-soft sm:size-28" />
          <button type="button" onClick={onEdit} className={btn("primary")}>
            <Icon name="edit" className="size-4" />
            Chỉnh sửa hồ sơ
          </button>
        </div>
        <h1 id="profile-name" className="mt-3 flex flex-wrap items-center gap-2 text-2xl font-extrabold sm:text-3xl">
          {name}
          {verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-xs font-extrabold text-[#2f5d27]">
              <Icon name="shield" className="size-3.5" />
              Đã xác minh
            </span>
          )}
        </h1>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-bold text-cocoa/85">
          <li className="flex items-center gap-1.5">
            <Icon name="pin" className="size-4 text-grape" />
            {placeText(profile.ward, profile.province)}
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="star" filled className="size-4 text-[#f5a300]" />
            {profile.rating.toLocaleString("vi-VN")} ({profile.ratingCount} đánh giá)
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="heart" className="size-4 text-grape" />
            {profile.experienceYears} năm kinh nghiệm
          </li>
          <li className="flex items-center gap-1.5">
            <Icon name="check" className="size-4 text-grape" />
            {profile.completedOrders} ca chăm sóc thành công
          </li>
        </ul>
      </div>
    </section>
  );
}
