




import { Heart } from "@/components/art/Doodles";
import { CatFace } from "@/components/art/Mascots";
import { button } from "@/components/ui/button";


import MyPets from "./MyPets";
import ProfileForm from "./ProfileForm";




export default function ProfileView() {
  return (
        <>
          <section className="relative overflow-hidden rounded-[28px] border-2 border-cocoa bg-lilac p-6 sm:p-8">
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
              <span className="grid size-28 shrink-0 place-items-center rounded-full border-2 border-cocoa bg-cream">
                <CatFace className="w-20" />
              </span>
              <div className="min-w-0 flex-1">
                <h1 className="text-4xl font-extrabold break-words">Chào Minh Anh!</h1>
                <p className="mt-1">
                  <span className="mr-2 inline-block rounded-full border-2 border-cocoa bg-white px-3 py-0.5 text-sm font-extrabold">
                    Khách hàng
                  </span>
                  Ở cùng PawMew từ 11/12/2026
                </p>
              </div>
              <button type="button" className={button("white", "sm")}>
                Đăng xuất
              </button>
            </div>
            <Heart className="bob absolute top-4 right-6 w-9" />
          </section>

          <MyPets />



          <div className="mt-8 max-w-2xl">
            <ProfileForm />
          </div>
        </>

  );
}
