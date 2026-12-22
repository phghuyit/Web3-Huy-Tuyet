import { Suspense } from "react";
import { PawLoader } from "@/components/ui/States";
import SitterMessages from "./_components/SitterMessages";

export const metadata = { title: "Tin nhắn | PawMew" };

// SitterMessages đọc ?booking= trên đường dẫn (useSearchParams) nên cần Suspense bao ngoài
export default function Page() {
  return (
    <Suspense fallback={<PawLoader label="Đang tải tin nhắn…" />}>
      <SitterMessages />
    </Suspense>
  );
}
