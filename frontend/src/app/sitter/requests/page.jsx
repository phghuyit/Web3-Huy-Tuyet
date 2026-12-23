import { Suspense } from "react";
import { PawLoader } from "@/components/ui/States";
import SitterOrders from "./_components/SitterOrders";

export const metadata = { title: "Đơn nhận được | PawMew" };

// SitterOrders đọc ?tab= trên đường dẫn (useSearchParams) nên cần Suspense bao ngoài
export default function Page() {
  return (
    <Suspense fallback={<PawLoader label="Đang tải đơn..." />}>
      <SitterOrders />
    </Suspense>
  );
}
