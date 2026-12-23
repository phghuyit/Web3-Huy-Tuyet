"use client";

import { useState } from "react";
import { PawLoader } from "@/components/ui/States";
import { useSitterDashboard } from "@/lib/sitterDashboard";
import { useSession } from "@/lib/session";
import PendingRequests from "./overview/PendingRequests";
import PerformanceCard from "./overview/PerformanceCard";
import QuickActions from "./overview/QuickActions";
import RecentNotifications from "./overview/RecentNotifications";
import StatCards from "./overview/StatCards";
import TodaySchedule from "./overview/TodaySchedule";
import WelcomeBanner from "./overview/WelcomeBanner";
import { btn } from "./overview/shared";

// Trang Tổng quan của bảo mẫu.
// Thứ tự ưu tiên: lời chào → số liệu → lịch hôm nay + đơn mới (cột chính) → thao tác nhanh, hồ sơ, thông báo (cột phụ)
export default function SitterHome() {
  const { user } = useSession();
  const { status, data, reload } = useSitterDashboard();
  const [decided, setDecided] = useState({}); // đơn đã chấp nhận / từ chối trên giao diện

  // Chờ đọc phiên đăng nhập (tránh lệch giữa server và trình duyệt với phần phụ thuộc ngày giờ)
  if (!user) return <div className="h-64" aria-hidden />;

  if (status === "loading") return <PawLoader label="Đang tải trang tổng quan…" />;

  if (status === "error") {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-[24px] bg-white p-8 text-center shadow-soft">
        <p className="font-display text-xl font-bold">Chưa tải được dữ liệu</p>
        <p className="mt-1 text-cocoa/80">Kiểm tra kết nối mạng rồi thử lại nhé.</p>
        <button type="button" onClick={reload} className={`${btn("primary")} mt-4`}>
          Thử lại
        </button>
      </div>
    );
  }

  const { today, requests, stats, profileChecks } = data;
  const pending = requests.filter((item) => !decided[item.id]).length;
  const ongoing = today.filter((item) => item.status === "UPCOMING" || item.status === "IN_PROGRESS").length;
  const nextSession = today.filter((item) => item.status === "UPCOMING").sort((a, b) => a.start.localeCompare(b.start))[0];

  return (
    <div className="space-y-6">
      <WelcomeBanner name={user.name} ongoing={ongoing} pending={pending} />
      <StatCards stats={stats} nextSession={nextSession} />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <TodaySchedule items={today} />
          <PendingRequests requests={requests} decided={decided} onDecide={(id, result) => setDecided((prev) => ({ ...prev, [id]: result }))} />
        </div>
        <div className="space-y-6">
          <QuickActions />
          <PerformanceCard stats={stats} checks={profileChecks} />
          <RecentNotifications />
        </div>
      </div>
    </div>
  );
}
