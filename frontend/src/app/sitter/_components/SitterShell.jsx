"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import SiteHeader from "@/components/layout/SiteHeader";
import SitterHeader, { SitterSidebar, SitterTabBar } from "@/components/sitter/SitterHeader";
import { button } from "@/components/ui/button";
import { CONTACT } from "@/lib/mock/home";
import { useSession } from "@/lib/session";
import { SitterNotificationsProvider } from "@/lib/sitterNotifications";

// Khung chung của mọi trang /sitter/*: chặn người chưa được duyệt, dựng header + sidebar (màn rộng) + thanh tab (màn hẹp) của bảo mẫu
export default function SitterShell({ children }) {
  const { user, ready, isSitter, setMode } = useSession();

  // Vào /sitter/* thì ghi nhận chế độ Bảo mẫu (để lần đăng nhập sau mở lại đúng chế độ).
  // Chỉ chạy 1 lần mỗi lần vào khu này: nếu theo dõi cả `mode` thì lúc bấm "Chuyển sang chế độ Khách",
  // effect sẽ chạy lại trước khi rời trang và ghi đè về "sitter".
  const synced = useRef(false);
  useEffect(() => {
    if (!ready || !isSitter || synced.current) return;
    synced.current = true;
    setMode("sitter");
  }, [ready, isSitter, setMode]);

  if (ready && !isSitter) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl px-5 py-10">
          <section className="mx-auto max-w-xl rounded-[28px] border-2 border-cocoa bg-lilac p-8 text-center">
            <h1 className="text-3xl font-extrabold">Khu vực dành cho bảo mẫu</h1>
            <p className="mt-2">{user ? "Hồ sơ bảo mẫu của bạn chưa được duyệt." : "Hãy đăng nhập để tiếp tục."}</p>
            <Link href={user ? "/" : "/login?next=/sitter"} className={`${button("pink")} mt-5`}>
              {user ? "Về trang chủ" : "Đăng nhập"}
            </Link>
          </section>
        </main>
      </>
    );
  }

  // Lúc chưa đọc xong phiên (kể cả khi prerender trên server) vẫn dựng trang con nhưng ẩn đi:
  // Next.js cần dựng được trang con để kiểm tra chuyển trang tức thì (instant navigation)
  return (
    <SitterNotificationsProvider>
      {ready ? <SitterHeader /> : <div aria-hidden className="h-18 border-b border-cocoa/10" />}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 pt-6 sm:px-5 lg:pt-8">
        {ready && <SitterSidebar />}
        <main className={`min-w-0 flex-1 pb-28 lg:pb-12 ${ready ? "" : "invisible"}`}>{children}</main>
      </div>
      <footer className="hidden border-t border-cocoa/10 py-4 text-center text-sm text-cocoa/80 lg:block">
        © 2026 PawMew · Cần hỗ trợ? <a href={`mailto:${CONTACT.email}`} className="font-bold underline underline-offset-4">{CONTACT.email}</a>
      </footer>
      {ready && <SitterTabBar />}
    </SitterNotificationsProvider>
  );
}
