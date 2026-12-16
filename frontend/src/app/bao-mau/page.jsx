import { Suspense } from "react";
import SectionTitle from "@/components/home/SectionTitle";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import SitterSearch from "./_components/SitterSearch";

export const metadata = { title: "Tìm bảo mẫu | PawMew" };

export default function SittersPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 py-12">
        <SectionTitle title="Tìm bảo mẫu cho bé">
          Chỉ hiện bảo mẫu đã được PawMew xác minh. Lọc theo khu vực, loài, dịch vụ, giá và ngày cần gửi.
        </SectionTitle>
        <div className="mt-8">
          <Suspense fallback={null}>
            <SitterSearch />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
