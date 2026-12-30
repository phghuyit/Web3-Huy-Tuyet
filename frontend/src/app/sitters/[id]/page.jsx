import { Suspense } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import SitterProfileView from "./_components/SitterProfileView";

export const metadata = { title: "Hồ sơ bảo mẫu | PawMew" };

async function SitterProfileLoader({ params }) {
  const { id } = await params;
  return <SitterProfileView id={id} />;
}

export default function SitterProfilePage({ params }) {
  return (
    <>
      <Suspense fallback={<div className="h-20" aria-hidden="true" />}>
        <SiteHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-4xl px-5 py-10">
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
          <SitterProfileLoader params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
