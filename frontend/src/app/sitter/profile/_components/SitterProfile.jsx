"use client";

import { useState } from "react";
import { PawLoader } from "@/components/ui/States";
import { saveSitterProfile, saveSitterServices, submitKyc, useSitterProfile } from "@/lib/api/sitterApi";
import { useSession } from "@/lib/session";
import { DataState, Notice } from "../../_components/ui";
import EditProfileDialog from "./EditProfileDialog";
import FacilityGallery from "./FacilityGallery";
import KycCard from "./KycCard";
import { AboutMe, PersonalInfo } from "./PersonalInfo";
import ProfileCompletion, { completionItems } from "./ProfileCompletion";
import ProfileCover from "./ProfileCover";
import ServicesPricing from "./ServicesPricing";

// Trang Hồ sơ cá nhân của bảo mẫu
export default function SitterProfile() {
  const { user, updateProfile } = useSession();
  const { status, data, reload } = useSitterProfile();
  if (!user) return <PawLoader label="Đang tải hồ sơ…" />;
  return (
    <DataState status={status} reload={reload} label="Đang tải hồ sơ…">
      <ProfileBoard user={user} updateProfile={updateProfile} data={data} />
    </DataState>
  );
}

function ProfileBoard({ user, updateProfile, data }) {
  // Họ tên, email, số điện thoại lấy từ tài khoản đang đăng nhập; phần còn lại từ hồ sơ bảo mẫu
  const [profile, setProfile] = useState(() => ({ ...data.profile, phone: user.phone || data.profile.phone }));
  const [kyc, setKyc] = useState(data.kyc);
  const [photos, setPhotos] = useState(data.photos);
  const [services, setServices] = useState(data.services);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  const saveProfile = async (form) => {
    const { name, email, skillsText, ...rest } = form;
    const saved = await saveSitterProfile(rest);
    setProfile((prev) => ({ ...prev, ...saved }));
    updateProfile({ name, phone: rest.phone }); // tên + số điện thoại dùng chung với header
    setEditing(false);
    setMessage("Đã lưu hồ sơ.");
  };

  const items = completionItems({ profile, kyc, photos, services, phone: profile.phone });

  return (
    <div className="space-y-5">
      <ProfileCover name={user.name} profile={profile} verified={kyc.status === "VERIFIED"} onEdit={() => setEditing(true)} />
      <Notice message={message} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-5 xl:order-1">
          <PersonalInfo name={user.name} email={user.email} profile={profile} onEdit={() => setEditing(true)} />
          <AboutMe profile={profile} onEdit={() => setEditing(true)} />
          <FacilityGallery
            photos={photos}
            onChange={(next, text) => {
              setPhotos(next);
              setMessage(text);
            }}
          />
          <ServicesPricing
            services={services}
            onSave={async (next) => {
              setServices(await saveSitterServices(next));
              setMessage("Đã lưu bảng giá dịch vụ.");
            }}
          />
        </div>
        <aside className="min-w-0 space-y-5 xl:order-2" aria-label="Tiến độ hồ sơ và xác minh">
          <div className="space-y-5 xl:sticky xl:top-24">
            <ProfileCompletion items={items} />
            <KycCard
              kyc={kyc}
              onSubmit={async (form) => {
                const { previews, ...rest } = form;
                const saved = await submitKyc(rest);
                setKyc({ ...kyc, ...saved, previews });
                setMessage("Đã gửi hồ sơ xác minh. PawMew sẽ duyệt trong 1–2 ngày làm việc.");
              }}
            />
          </div>
        </aside>
      </div>

      {editing && (
        <EditProfileDialog
          initial={{ ...profile, name: user.name, email: user.email, skillsText: profile.skills.join(", ") }}
          onSave={saveProfile}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
