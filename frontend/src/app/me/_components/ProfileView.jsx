"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart } from "@/components/art/Doodles";
import { CatFace } from "@/components/art/Mascots";
import { button } from "@/components/ui/button";
import { imageError, toSquareDataUrl } from "@/lib/image";
import { useSession } from "@/lib/session";
import MyPets from "./MyPets";
import ProfileForm from "./ProfileForm";

const fmt = (iso) => (iso ? new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "");

export default function ProfileView() {
  const { user, ready, logout, updateProfile } = useSession();
  const router = useRouter();
  const [avatarError, setAvatarError] = useState("");

  const pickAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const bad = imageError(file);
    if (bad) return setAvatarError(bad);
    try {
      updateProfile({ avatar: await toSquareDataUrl(file, 256) });
      setAvatarError("");
    } catch {
      setAvatarError("Không đọc được ảnh này, hãy thử ảnh khác.");
    }
  };

  if (!ready) return <div className="h-64" aria-hidden />;
  if (!user) {
    return (
      <section className="rounded-[28px] border-2 border-cocoa bg-lilac p-8 text-center">
        <h1 className="text-3xl font-extrabold">Bạn chưa đăng nhập</h1>
        <p className="mt-2">Đăng nhập để xem và sửa hồ sơ của bạn.</p>
        <Link href="/login?next=/me" className={`${button("pink")} mt-5`}>Đăng nhập</Link>
      </section>
    );
  }

  return (
    <>
      <section className="relative overflow-hidden rounded-[28px] border-2 border-cocoa bg-lilac p-6 sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <div className="flex shrink-0 flex-col items-center gap-2">
            <span className="grid size-28 place-items-center overflow-hidden rounded-full border-2 border-cocoa bg-cream">
              {user.avatar ? <img src={user.avatar} alt={`Ảnh của ${user.name}`} className="size-full object-cover" /> : <CatFace className="w-20" />}
            </span>
            <div className="flex gap-2">
              <label className={`${button("white", "sm")} has-focus-visible:outline-3 has-focus-visible:outline-cocoa`}>
                <input type="file" accept="image/*" onChange={pickAvatar} className="sr-only" />
                {user.avatar ? "Đổi ảnh" : "Thêm ảnh"}
              </label>
              {user.avatar && (
                <button type="button" onClick={() => updateProfile({ avatar: "" })} className={button("danger", "sm")}>
                  Xoá ảnh
                </button>
              )}
            </div>
            {avatarError && <p role="alert" className="max-w-48 text-sm font-bold text-alert">{avatarError}</p>}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl font-extrabold break-words">Chào {user.name}!</h1>
            <p className="mt-1">
              <span className="mr-2 inline-block rounded-full border-2 border-cocoa bg-white px-3 py-0.5 text-sm font-extrabold">
                Khách hàng
              </span>
              {user.joinedAt ? `Ở cùng PawMew từ ${fmt(user.joinedAt)}` : "Thành viên PawMew"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/");
            }}
            className={button("white", "sm")}
          >
            Đăng xuất
          </button>
        </div>
        <Heart className="bob absolute top-4 right-6 w-9" />
      </section>

      <MyPets />

      <ProfileForm />
    </>
  );
}
