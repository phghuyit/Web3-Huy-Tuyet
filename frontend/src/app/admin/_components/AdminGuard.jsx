"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/lib/session";

export default function AdminGuard({ children }) {
  const { user, ready, isAdmin } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/admin")}`);
    } else if (!isAdmin) {
      router.replace("/");
    }
  }, [ready, user, isAdmin, router, pathname]);

  if (!ready || !isAdmin) {
    return (
      <div className="grid min-h-dvh place-items-center text-admin-muted">
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  return children;
}
