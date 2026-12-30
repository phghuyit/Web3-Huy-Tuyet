import Icon from "@/components/ui/Icon";
import { ANIMAL_LABELS, btn } from "../../_components/overview/shared";
import { SectionTitle, SURFACE } from "../../_components/ui";
import { ANIMAL_OPTIONS, fmtBirthday, GENDERS } from "./profileShared";
import { placeText } from "@/lib/address";

function Row({ label, children }) {
  return (
    <div className="min-w-0 rounded-2xl bg-cream/70 px-4 py-3">
      <dt className="text-xs font-bold text-cocoa/75">{label}</dt>
      <dd className="mt-0.5 font-bold break-words">{children}</dd>
    </div>
  );
}

// Thông tin cá nhân (chỉ đọc). Nút "Chỉnh sửa" mở hộp thoại sửa hồ sơ.
export function PersonalInfo({ name, email, profile, onEdit }) {
  return (
    <section id="personal" aria-labelledby="personal-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle
        id="personal-title"
        icon="user"
        title="Thông tin cá nhân"
        subtitle="Chỉ khách đã đặt lịch mới thấy số điện thoại và địa chỉ của bạn"
        action={
          <button type="button" onClick={onEdit} className={btn("soft")}>
            <Icon name="edit" className="size-4" />
            Chỉnh sửa
          </button>
        }
      />
      <dl className="grid gap-2 sm:grid-cols-2">
        <Row label="Họ và tên">{name}</Row>
        <Row label="Ngày sinh">{fmtBirthday(profile.birthday)}</Row>
        <Row label="Giới tính">{GENDERS[profile.gender] ?? "Chưa cập nhật"}</Row>
        <Row label="Số điện thoại">{profile.phone || "Chưa cập nhật"}</Row>
        <Row label="Email">{email}</Row>
        <Row label="Địa chỉ">{placeText(profile.addressDetail, profile.ward, profile.province)}</Row>
        <div className="sm:col-span-2">
          <Row label="Khu vực nhận chăm sóc">{profile.serviceAreas.join(" · ")}</Row>
        </div>
      </dl>
    </section>
  );
}

// Giới thiệu bản thân + kinh nghiệm, loài nhận chăm sóc, kỹ năng, thời gian nhận
export function AboutMe({ profile, onEdit }) {
  const animals = profile.animals.map((id) => ANIMAL_OPTIONS.find((item) => item.id === id)?.label ?? ANIMAL_LABELS[id] ?? id);
  return (
    <section id="about" aria-labelledby="about-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle
        id="about-title"
        icon="heart"
        tone="bg-pink"
        title="Giới thiệu bản thân"
        action={
          <button type="button" onClick={onEdit} className={btn("soft")}>
            <Icon name="edit" className="size-4" />
            Chỉnh sửa
          </button>
        }
      />
      <p className="rounded-[20px] bg-peach/40 p-4 leading-relaxed">{profile.bio || "Bạn chưa viết giới thiệu. Vài dòng về bản thân giúp khách tin tưởng hơn."}</p>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="flex items-center gap-1.5 text-sm font-extrabold"><Icon name="star" className="size-4 text-grape" />Kinh nghiệm</dt>
          <dd className="mt-1 text-sm">{profile.experienceYears} năm chăm sóc chó mèo{profile.certifications ? ` · ${profile.certifications}` : ""}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-sm font-extrabold"><Icon name="clock" className="size-4 text-grape" />Thời gian nhận chăm sóc</dt>
          <dd className="mt-1 text-sm">{profile.availability}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-sm font-extrabold"><Icon name="paw" className="size-4 text-grape" />Thú cưng có thể chăm sóc</dt>
          <dd className="mt-1.5 flex flex-wrap gap-1.5">
            {animals.map((label) => (
              <span key={label} className="rounded-full bg-mint px-3 py-1 text-xs font-extrabold text-[#2f5d27]">{label}</span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1.5 text-sm font-extrabold"><Icon name="zap" className="size-4 text-grape" />Kỹ năng đặc biệt</dt>
          <dd className="mt-1.5 flex flex-wrap gap-1.5">
            {profile.skills.map((skill) => (
              <span key={skill} className="rounded-full bg-lilac px-3 py-1 text-xs font-extrabold text-grape">{skill}</span>
            ))}
          </dd>
        </div>
      </dl>
    </section>
  );
}
