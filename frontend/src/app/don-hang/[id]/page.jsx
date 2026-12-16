import { Suspense } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import OrderDetail from "../_components/OrderDetail";

export const metadata = { title: "Chi tiết đơn | PawMew" };

async function Content({ params }) {
  return <OrderDetail id={(await params).id} />;
}

export default function OrderDetailPage({ params }) {
  return (
    <>
      <Suspense fallback={<div className="h-20" aria-hidden="true" />}>
        <SiteHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-4xl px-5 py-10">
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
          <Content params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
