import { Suspense } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { PawLoader } from "@/components/ui/States";
import PaymentResult from "./_components/PaymentResult";

export const metadata = { title: "Kết quả thanh toán | PawMew" };

// PaymentResult đọc tham số VNPay trên đường dẫn (useSearchParams) nên cần Suspense bao ngoài
export default function PaymentResultPage() {
  return (
    <>
      <Suspense fallback={<div className="h-20" aria-hidden="true" />}>
        <SiteHeader />
      </Suspense>
      <main className="mx-auto min-h-[60vh] w-full max-w-2xl px-5 py-10">
        <Suspense fallback={<PawLoader label="Đang kiểm tra thanh toán…" />}>
          <PaymentResult />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
