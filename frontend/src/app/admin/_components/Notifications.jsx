"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { useAdmin } from "@/lib/admin";
import { getInbox, markAllNotificationsRead, markNotificationRead } from "@/lib/api/adminApi";
import { span, useNow } from "./format";
import Popover from "./Popover";
import { Empty, TextButton } from "./ui";

const REFRESH_MS = 30000;

// Bấm vào thông báo thì mở trang xử lý và tải lại các danh sách của trang đó
const TARGETS = {
  KYC_SUBMITTED: { href: "/admin/sitters", lists: ["sitters"] },
  BOOKING_CANCELLED_PAID: { href: "/admin/bookings", lists: ["bookings", "payments"] },
  BOOKING_COMPLETED: { href: "/admin/bookings", lists: ["bookings", "payments"] },
  DISPUTE_OPENED: { href: "/admin/disputes", lists: ["payments"] },
  REFUND_NEEDED: { href: "/admin/refunds", lists: ["payments", "refunds"] },
};

// Chuông thông báo: việc mới cần admin xử lý, tự cập nhật mỗi 30 giây khi đang mở trang
export default function Notifications() {
  const router = useRouter();
  const now = useNow();
  const { reload } = useAdmin();
  const [inbox, setInbox] = useState(null); // null: chưa tải xong lần đầu
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      getInbox().then(
        (data) => {
          setInbox(data);
          setError("");
        },
        (err) => setError(err.message),
      ),
    [],
  );

  useEffect(() => {
    load();
    const refresh = () => document.visibilityState === "visible" && load();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  const mark = (request) => request.then(load, (err) => setError(err.message));
  const open = (item, close) => {
    if (!item.isRead) mark(markNotificationRead(item.id));
    const target = TARGETS[item.type];
    if (!target) return;
    close();
    reload(...target.lists);
    router.push(target.href);
  };

  const unread = inbox?.unreadCount ?? 0;
  const items = inbox?.items ?? [];

  return (
    <Popover
      label={unread ? `Thông báo, ${unread} chưa đọc` : "Thông báo"}
      className="relative grid size-11 place-items-center rounded-lg border border-admin-line2 bg-white hover:bg-admin-bg"
      button={
        <>
          <Icon name="bell" />
          {unread > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-admin-accent px-1 text-center text-xs leading-5 font-semibold text-white">{unread > 99 ? "99+" : unread}</span>}
        </>
      }
    >
      {(close) => (
        <div className="w-80 max-w-[calc(100vw-3rem)]">
          <div className="flex min-h-9 items-center justify-between gap-3 px-3">
            <p className="font-bold">Thông báo</p>
            {unread > 0 && <TextButton onClick={() => mark(markAllNotificationsRead())}>Đánh dấu đã đọc hết</TextButton>}
          </div>
          {error && <p role="alert" className="mx-3 my-1 rounded-lg bg-[#fce4e2] px-3 py-2 text-[13px] text-[#8c2019]">Không tải được thông báo. {error}</p>}
          {!inbox && !error && <p role="status" className="px-3 py-6 text-center text-admin-mute">Đang tải...</p>}
          {inbox && items.length === 0 && <Empty icon="bell" title="Chưa có thông báo" />}
          {items.length > 0 && (
            <ul className="max-h-96 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => open(item, close)} className="flex w-full cursor-pointer gap-2.5 rounded-lg px-3 py-2.5 text-left hover:bg-admin-bg">
                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.isRead ? "" : "bg-admin-accent"}`} />
                    <span className="min-w-0">
                      <span className={`block ${item.isRead ? "font-medium" : "font-bold"}`}>
                        {item.title}
                        {!item.isRead && <span className="sr-only"> (chưa đọc)</span>}
                      </span>
                      <span className="block text-[13px]">{item.content}</span>
                      {now > 0 && <span className="block text-[13px] text-admin-mute">{now - new Date(item.createdAt) < 60000 ? "Vừa xong" : `${span(now - new Date(item.createdAt))} trước`}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Popover>
  );
}
