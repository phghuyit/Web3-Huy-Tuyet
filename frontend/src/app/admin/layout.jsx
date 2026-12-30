import { Suspense } from "react";
import { Be_Vietnam_Pro } from "next/font/google";
import { AdminProvider } from "@/lib/admin";
import AdminGuard from "./_components/AdminGuard";
import AdminShell from "./_components/AdminShell";

const font = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700"], display: "swap" });

// Khu quản trị có giao diện riêng, không dùng header/footer và font của phía khách
export default function AdminLayout({ children }) {
  return (
    <div className={`${font.className} admin min-h-dvh bg-admin-bg text-sm text-admin-ink tabular-nums`}>
      <Suspense fallback={null}>
        <AdminGuard>
          <AdminProvider>
            <AdminShell>{children}</AdminShell>
          </AdminProvider>
        </AdminGuard>
      </Suspense>
    </div>
  );
}
