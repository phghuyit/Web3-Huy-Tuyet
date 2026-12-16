"use client";

import Link from "next/link";
import { useState } from "react";
import SitterAvatar from "@/app/bao-mau/_components/SitterAvatar";
import { EmptyState, PawLoader } from "@/components/ui/States";
import { button } from "@/components/ui/button";
import { formatVnd } from "@/lib/mock/home";
import { effectiveStatus, FILTERS, fmtDate, useNow, useOrders } from "@/lib/orders";
import { useSession } from "@/lib/session";
import { lineWhen, serviceLabel, StatusChip } from "./shared";

export default function OrderList() {
  const { user, ready: sessionReady } = useSession();
  const { orders, ready } = useOrders();
  const now = useNow(30000);
  const [filter, setFilter] = useState("ALL");

  if (!sessionReady || !ready) return <PawLoader />;
  if (!user)
    return (
      <EmptyState title="Đăng nhập để xem đơn" action={<Link href="/login?next=/don-hang" className={button("pink")}>Đăng nhập</Link>}>
        Các đơn đặt lịch của bạn được lưu theo tài khoản.
      </EmptyState>
    );

  const rows = orders.map((order) => ({ order, status: effectiveStatus(order, now) }));
  const active = FILTERS.find((item) => item.id === filter);
  const shown = rows.filter((row) => active.match(row.status));
  const countOf = (item) => rows.filter((row) => item.match(row.status)).length;

  return (
    <>
      <div role="radiogroup" aria-label="Lọc theo trạng thái" className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <label key={item.id} className="cursor-pointer rounded-full border-2 border-cocoa/20 bg-white px-4 py-1.5 text-sm font-extrabold has-checked:border-cocoa has-checked:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-cocoa">
            <input type="radio" name="order-filter" value={item.id} checked={filter === item.id} onChange={() => setFilter(item.id)} className="sr-only" />
            {item.label}
            <span className="ml-1.5 font-bold text-cocoa/55">{countOf(item)}</span>
          </label>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-[28px] border-2 border-cocoa/15 bg-white">
          <EmptyState
            title={orders.length === 0 ? "Chưa có đơn nào" : "Không có đơn ở mục này"}
            action={orders.length === 0 ? <Link href="/bao-mau" className={button("pink")}>Tìm bảo mẫu</Link> : null}
          >
            {orders.length === 0 ? "Chọn một bảo mẫu và đặt lịch, đơn của bạn sẽ hiện ở đây để theo dõi." : "Thử chọn mục khác ở phía trên."}
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {shown.map(({ order, status }) => (
            <li key={order.id}>
              <Link href={`/don-hang/${order.id}`} className="block rounded-[28px] border-2 border-cocoa/15 bg-white p-5 transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-cocoa hover:shadow-soft sm:p-6">
                <div className="flex flex-wrap items-center gap-4">
                  <SitterAvatar sitter={{ id: order.sitterId, name: order.sitterName }} className="size-14" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-xl font-extrabold">{order.sitterName}</span>
                      <StatusChip status={status} />
                    </p>
                    <p className="text-sm text-cocoa/65">
                      {order.id} · Đặt ngày {fmtDate(order.createdAt)}
                    </p>
                  </div>
                  <p className="font-display text-xl font-extrabold">{formatVnd(order.total)}</p>
                </div>
                <ul className="mt-4 space-y-1 border-t-2 border-dashed border-cocoa/15 pt-3 text-sm">
                  {order.lines.map((line) => (
                    <li key={line.type} className="flex flex-wrap gap-x-2">
                      <span className="font-bold">{serviceLabel(line.type)}</span>
                      <span className="text-cocoa/75">
                        {lineWhen(line)} · {line.pets.map((pet) => pet.name).join(", ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
