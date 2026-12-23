"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { NOTIFICATION_ICONS, NOTIFICATION_TONES, timeAgo, useSitterNotifications } from "@/lib/sitterNotifications";
import { Panel, PanelEmpty } from "./shared";

// Thông báo gần đây (dùng chung trạng thái đã đọc với chuông trên header)
export default function RecentNotifications() {
  const { items, unread, markRead } = useSitterNotifications();
  const [now] = useState(() => Date.now());

  return (
    <Panel title="Thông báo gần đây" icon="bell" tone="bg-pink" count={unread}>
      {items.length === 0 ? (
        <PanelEmpty>Chưa có thông báo nào. Đơn mới, tin nhắn và đánh giá sẽ hiện ở đây.</PanelEmpty>
      ) : (
        <>
          <ul className="space-y-1">
            {items.slice(0, 4).map((item) => (
              <li key={item.id}>
                <Link href={item.href} onClick={() => markRead(item.id)} className={`flex gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-lilac/50 ${item.read ? "" : "bg-lilac/25"}`}>
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${NOTIFICATION_TONES[item.type] ?? "bg-cream"}`}>
                    <Icon name={NOTIFICATION_ICONS[item.type] ?? "bell"} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm leading-snug ${item.read ? "" : "font-bold"}`}>{item.text}</span>
                    <span className="mt-0.5 block text-xs text-cocoa/70">
                      {timeAgo(item.at, now)}
                      {!item.read && <span className="sr-only"> · chưa đọc</span>}
                    </span>
                  </span>
                  {!item.read && <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-grape" />}
                </Link>
              </li>
            ))}
          </ul>
          {unread > 0 && (
            <button type="button" onClick={() => markRead()} className="mt-3 w-full cursor-pointer rounded-full bg-cream py-2 text-sm font-extrabold text-grape transition-colors hover:bg-lilac/50">
              Đánh dấu tất cả đã đọc
            </button>
          )}
        </>
      )}
    </Panel>
  );
}
