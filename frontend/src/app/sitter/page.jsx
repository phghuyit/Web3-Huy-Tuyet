import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import SitterHome from "./_components/SitterHome";

export const metadata = { title: "Khu bảo mẫu | PawMew" };

export default function SitterPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 py-10">
        <SitterHome />
      </main>
      <SiteFooter />
    </>
  );
}
