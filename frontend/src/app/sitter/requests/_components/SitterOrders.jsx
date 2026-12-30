"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PawLoader } from "@/components/ui/States";
import Icon from "@/components/ui/Icon";
import * as bookingApi from "@/lib/api/bookingApi";
import { useSession } from "@/lib/session";
import { useSitterOrders } from "@/lib/sitterOrders";
import AcceptDialog from "../../_components/AcceptDialog";
import RejectDialog from "../../_components/RejectDialog";
import { ORDER_TABS, SOON_MS, statusOf } from "../../_components/orderShared";
import { btn } from "../../_components/overview/shared";
import { CompleteDialog, OrderDetailDialog } from "./OrderDialogs";
import OrderCard from "./OrderCard";
import OrderFilters, { EMPTY_FILTERS } from "./OrderFilters";
import OrdersEmpty from "./OrdersEmpty";
import OrdersHeader from "./OrdersHeader";
import OrderTabs from "./OrderTabs";

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (ms) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

// Đơn có thời gian chăm sóc giao với khoảng đã chọn không
function inRange(order, range, now) {
  if (range === "ALL") return true;
  const from = new Date(order.start).getTime();
  const to = new Date(order.end).getTime();
  const today = startOfDay(now);
  const [a, b] = {
    TODAY: [today, today + DAY],
    NEXT7: [today, today + 7 * DAY],
    NEXT30: [today, today + 30 * DAY],
    PAST30: [today - 30 * DAY, today],
  }[range];
  return from < b && to >= a;
}

const normalize = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

const SORTERS = {
  NEWEST: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  // Đơn có hạn (phản hồi / thanh toán) lên trước, hạn gần nhất trước
  DEADLINE: (a, b) => (a.deadline ? new Date(a.deadline).getTime() : Infinity) - (b.deadline ? new Date(b.deadline).getTime() : Infinity),
  START: (a, b) => new Date(a.start) - new Date(b.start),
};

// Trang Đơn nhận được của bảo mẫu
export default function SitterOrders() {
  const { user } = useSession();
  const { status, data, reload } = useSitterOrders();
  // Mở sẵn tab qua đường dẫn, ví dụ /sitter/requests?tab=COMPLETED
  const wanted = useSearchParams().get("tab");
  const initialTab = ORDER_TABS.some((item) => item.id === wanted) ? wanted : "PENDING";
  // Chưa đọc xong phiên (kể cả lúc dựng trên server) thì chưa vẽ: thời gian còn lại phụ thuộc giờ của trình duyệt
  if (!user || status === "loading") return <PawLoader label="Đang tải đơn..." />;
  if (status === "error")
    return (
      <div className="rounded-[24px] bg-white p-8 text-center shadow-soft">
        <p className="font-bold">Chưa tải được danh sách đơn.</p>
        <button type="button" onClick={reload} className={`${btn("primary")} mt-4`}>Thử lại</button>
      </div>
    );
  return <OrdersBoard initialOrders={data.orders} responseRate={data.responseRate} initialTab={initialTab} onReload={reload} />;
}

function OrdersBoard({ initialOrders, responseRate, initialTab, onReload }) {
  const [orders, setOrders] = useState(initialOrders);
  const [now, setNow] = useState(() => Date.now());
  const [tab, setTab] = useState(initialTab);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [dialog, setDialog] = useState(null); // { type: "accept" | "reject" | "detail" | "complete", order }
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  // Đếm ngược: cập nhật mỗi 30 giây
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30 * 1000);
    return () => clearInterval(timer);
  }, []);

  const withStatus = useMemo(() => orders.map((order) => ({ order, status: statusOf(order, now) })), [orders, now]);

  // Lọc theo tìm kiếm + dịch vụ + thời gian (áp cho mọi tab để số trên tab khớp kết quả)
  const filtersActive = filters.query.trim() !== "" || filters.service !== "ALL" || filters.range !== "ALL";
  const matched = useMemo(() => {
    const q = normalize(filters.query.trim());
    return withStatus.filter(({ order }) => {
      if (filters.service !== "ALL" && order.service !== filters.service) return false;
      if (!inRange(order, filters.range, now)) return false;
      if (!q) return true;
      return [order.pet.name, order.customer, order.id].some((text) => normalize(text).includes(q));
    });
  }, [withStatus, filters, now]);

  const counts = Object.fromEntries(ORDER_TABS.map((item) => [item.id, matched.filter(({ status }) => item.statuses.includes(status)).length]));
  const activeTab = ORDER_TABS.find((item) => item.id === tab);
  const shown = matched.filter(({ status }) => activeTab.statuses.includes(status)).sort((a, b) => SORTERS[filters.sort](a.order, b.order));

  const pending = withStatus.filter(({ status }) => status === "PENDING_SITTER");
  const expiringSoon = pending.filter(({ order }) => new Date(order.deadline).getTime() - now < SOON_MS).length;

  const update = (id, changes) => setOrders((prev) => prev.map((order) => (order.id === id ? { ...order, ...changes } : order)));
  const close = () => setDialog(null);
  const done = (text) => {
    setMessage(text);
    close();
  };

  const accept = async (order) => {
    setActionError("");
    try {
      const updated = await bookingApi.acceptBooking(order.id);
      update(order.id, { status: updated?.status || "AWAITING_PAYMENT", deadline: updated?.paymentExpiresAt });
      if (onReload) await onReload();
      done(`Đã chấp nhận đơn ${order.bookingCode || order.id}. Đơn chuyển sang mục "Chờ thanh toán".`);
    } catch (err) {
      setActionError(err?.message || "Không chấp nhận được đơn.");
      close();
    }
  };
  const reject = async (order, reason) => {
    setActionError("");
    try {
      await bookingApi.rejectBooking(order.id, reason);
      update(order.id, { status: "REJECTED", reason });
      if (onReload) await onReload();
      done(`Đã từ chối đơn ${order.bookingCode || order.id}. Đơn chuyển sang mục "Đã hủy".`);
    } catch (err) {
      setActionError(err?.message || "Không từ chối được đơn.");
      close();
    }
  };
  const checkin = async (order) => {
    setActionError("");
    try {
      await bookingApi.startBooking(order.id);
      update(order.id, { status: "IN_PROGRESS" });
      if (onReload) await onReload();
      done(`Đã check-in đơn ${order.bookingCode || order.id}. Đơn chuyển sang mục "Đang chăm sóc".`);
    } catch (err) {
      setActionError(err?.message || "Không check-in được đơn.");
    }
  };
  const complete = async (order) => {
    setActionError("");
    try {
      await bookingApi.completeBooking(order.id);
      update(order.id, { status: "COMPLETED", deadline: undefined });
      if (onReload) await onReload();
      done(`Đã hoàn thành đơn ${order.bookingCode || order.id}. Khách sẽ được mời đánh giá.`);
    } catch (err) {
      setActionError(err?.message || "Không hoàn thành được đơn.");
      close();
    }
  };

  const changeTab = (id) => {
    setTab(id);
    setMessage("");
  };

  return (
    <div className="space-y-5">
      <OrdersHeader pending={pending.length} expiringSoon={expiringSoon} responseRate={responseRate} />

      <OrderFilters filters={filters} onChange={setFilters} resultCount={matched.length} active={filtersActive} />

      <OrderTabs active={tab} counts={counts} onChange={changeTab} />

      {actionError && (
        <p role="alert" className="rounded-[20px] border-2 border-alert bg-alert/10 px-4 py-3 text-sm font-bold text-alert">
          {actionError}
        </p>
      )}
      <p role="status" className={message ? "flex items-center gap-2 rounded-[20px] bg-mint px-4 py-3 text-sm font-bold text-[#2f5d27]" : "sr-only"}>
        {message && <Icon name="check" className="size-4 shrink-0" />}
        {message}
      </p>

      <section id="orders-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {shown.length === 0 ? (
          <OrdersEmpty
            tab={orders.length ? tab : "ALL"}
            filtered={filtersActive && orders.length > 0}
            elsewhere={ORDER_TABS.filter((item) => item.id !== tab && counts[item.id] > 0).map((item) => ({ ...item, count: counts[item.id] }))}
            onClearFilters={() => setFilters({ ...EMPTY_FILTERS, sort: filters.sort })}
            onPickTab={changeTab}
          />
        ) : (
          <ul className="space-y-4">
            {shown.map(({ order, status }) => (
              <li key={order.id}>
                <OrderCard
                  order={order}
                  status={status}
                  now={now}
                  on={{
                    detail: () => setDialog({ type: "detail", order }),
                    accept: () => setDialog({ type: "accept", order }),
                    reject: () => setDialog({ type: "reject", order }),
                    complete: () => setDialog({ type: "complete", order }),
                    checkin: () => checkin(order),
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {dialog?.type === "detail" && <OrderDetailDialog order={dialog.order} status={statusOf(dialog.order, now)} onClose={close} />}
      {dialog?.type === "accept" && <AcceptDialog order={dialog.order} onConfirm={() => accept(dialog.order)} onClose={close} />}
      {dialog?.type === "reject" && <RejectDialog order={dialog.order} onConfirm={(reason) => reject(dialog.order, reason)} onClose={close} />}
      {dialog?.type === "complete" && <CompleteDialog order={dialog.order} onConfirm={() => complete(dialog.order)} onClose={close} />}
    </div>
  );
}
