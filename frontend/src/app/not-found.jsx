import Link from "next/link";
import { Cat, Dog } from "@/components/art/Mascots";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { button } from "@/components/ui/button";

export const metadata = { title: "Không tìm thấy trang | PawMew" };

// Trang 404: địa chỉ không tồn tại hoặc trang gọi notFound() (vd bảo mẫu không có thật)
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-5 py-16 text-center">
        <div className="flex items-end gap-2" aria-hidden="true">
          <Cat sleepy className="w-28 sm:w-36" />
          <Dog className="w-28 sm:w-36" />
        </div>
        <p className="mt-6 font-display text-6xl font-extrabold text-pink sm:text-7xl" aria-hidden="true">404</p>
        <h1 className="mt-2 text-3xl leading-tight font-extrabold text-balance sm:text-4xl">Ôi, trang này đi lạc mất rồi!</h1>
        <p className="mt-3 max-w-md text-lg text-cocoa/75">
          Đường dẫn không đúng hoặc trang đã được chuyển đi. Các bé vẫn đang đợi bạn ở trang chủ nè.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={button("pink")}>Về trang chủ</Link>
          <Link href="/sitters" className={button("white")}>Tìm bảo mẫu</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
