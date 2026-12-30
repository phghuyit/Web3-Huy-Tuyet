"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SitterAvatar from "@/app/sitters/_components/SitterAvatar";
import Icon from "@/components/ui/Icon";
import { EmptyState, PawLoader } from "@/components/ui/States";
import { button } from "@/components/ui/button";
import { formatVnd } from "@/lib/mock/home";
import { countdown, effectiveStatus, freeCancelUntil, fmtDateTime, paymentExpiresAt, responseDeadline, serviceStart, STATUS, useNow, useOrders } from "@/lib/orders";
import { useSession } from "@/lib/session";
import { CancelDialog, PayDialog } from "./OrderDialogs";
import { animalName, lineWhen, serviceLabel, StatusChip } from "./shared";
import { placeText } from "@/lib/address";

const STEPS = ["Gửi yêu cầu", "Bảo mẫu chấp nhận", "Thanh toán", "Chăm sóc", "Hoàn thành"];
const STEP_OF = { PENDING_SITTER: 0, AWAITING_PAYMENT: 1, CONFIRMED: 2, IN_PROGRESS: 3, COMPLETED: 4 };

function Stepper({ current }) {
  return (
    <ol className="mt-6 grid grid-cols-5 gap-1">
      {STEPS.map((label, index) => {
        const done = index < current;
        const here = index === current;
        return (
          <li key={label} className="flex flex-col items-center gap-1.5 text-center">
            <span className={`grid size-9 place-items-center rounded-full border-2 border-cocoa font-display font-extrabold ${done ? "bg-mint" : here ? "bg-pink shadow-pop" : "bg-white text-cocoa/40"}`}>
              {done ? <Icon name="check" className="size-5" /> : index + 1}
            </span>
            <span className={`text-xs sm:text-sm ${here ? "font-extrabold" : done ? "font-bold" : "text-cocoa/55"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderDetail({ id }) {
  const { user, ready: sessionReady } = useSession();
  const { orders, ready, fetchOrderById, moveOrder } = useOrders();
  const now = useNow(1000);
  const [dialog, setDialog] = useState(null); // "pay" | "cancel"
  const [actionError, setActionError] = useState("");
  const [fetching, setFetching] = useState(false);

  const existingOrder = orders.find((item) => item.id === id);

  useEffect(() => {
    if (!user || !ready || existingOrder) return;
    let active = true;
    setFetching(true);
    fetchOrderById(id)
      .catch(() => {})
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, [user, ready, existingOrder, fetchOrderById, id]);

  if (!sessionReady || !ready || fetching || now === 0) return <PawLoader />;
  if (!user)
    return (
      <EmptyState title="Đăng nhập để xem đơn" action={<Link href={`/login?next=/orders/${id}`} className={button("pink")}>Đăng nhập</Link>}>
        Đơn đặt lịch được lưu theo tài khoản của bạn.
      </EmptyState>
    );
  const order = existingOrder;
  if (!order)
    return (
      <EmptyState title="Không tìm thấy đơn" action={<Link href="/orders" className={button("pink")}>Về danh sách đơn</Link>}>
        Đơn này không tồn tại hoặc không thuộc tài khoản của bạn.
      </EmptyState>
    );

  const runAction = async (fn) => {
    setActionError("");
    try {
      await fn();
      return true;
    } catch (err) {
      setActionError(err?.message || "Thao tác thất bại. Vui lòng thử lại.");
      return false;
    }
  };

  const status = effectiveStatus(order, now);
  const expiredFrom = order.status !== status ? order.status : null;
  const canCancel = ["PENDING_SITTER", "AWAITING_PAYMENT", "CONFIRMED"].includes(status);
  const paid = Boolean(order.paidAt);

  // Nội dung thông báo theo trạng thái
  let banner;
  if (status === "PENDING_SITTER") banner = `Đang chờ ${order.sitterName} phản hồi. Nếu chưa có phản hồi, đơn sẽ hết hạn sau ${countdown(responseDeadline(order).getTime() - now)}.`;
  else if (status === "AWAITING_PAYMENT") banner = `${order.sitterName} đã chấp nhận! Chỗ của bạn được giữ đến ${fmtDateTime(paymentExpiresAt(order))} (còn ${countdown(paymentExpiresAt(order).getTime() - now)}). Hãy thanh toán để chốt lịch.`;
  else if (status === "CONFIRMED") {
    const until = freeCancelUntil(order);
    // Hủy miễn phí tới 24 giờ trước giờ bắt đầu; đơn đặt sát giờ thì chỉ trong 30 phút đầu sau khi thanh toán
    const start = serviceStart(order).getTime();
    const reason = Math.abs(until.getTime() - (start - 24 * 3600 * 1000)) < 1000 ? "24 giờ trước giờ bắt đầu dịch vụ" : "30 phút đầu sau khi thanh toán";
    banner = now <= until.getTime()
      ? `Lịch đã được chốt. Bạn được hủy miễn phí từ bây giờ cho tới ${fmtDateTime(until)} (${reason}), còn ${countdown(until.getTime() - now)}.`
      : "Lịch đã được chốt. Đã quá hạn hủy miễn phí, hủy lúc này chỉ được hoàn một phần.";
  } else if (status === "IN_PROGRESS") banner = `${order.sitterName} đang chăm sóc bé. Ảnh và nhật ký sẽ được cập nhật bên dưới.`;
  else if (status === "COMPLETED") banner = "Dịch vụ đã hoàn thành. Bạn có 3 ngày để kiểm tra, nếu có vấn đề gì PawMew sẽ hỗ trợ bạn.";
  else if (status === "REJECTED") banner = `${order.sitterName} chưa thể nhận đơn này. Bạn có thể chọn bảo mẫu khác.`;
  else if (status === "EXPIRED") banner = expiredFrom === "AWAITING_PAYMENT" ? "Đơn đã hết hạn vì quá thời gian giữ chỗ để thanh toán. Bạn chưa bị trừ tiền." : "Đơn đã hết hạn vì bảo mẫu chưa kịp phản hồi.";
  else banner = `Đơn đã được hủy${order.cancelReason ? ` (${order.cancelReason.toLowerCase()})` : ""}.${paid ? " Yêu cầu hoàn tiền đã được ghi nhận, PawMew sẽ chuyển lại tiền vào tài khoản bạn đã cung cấp." : ""}`;

  const bad = ["REJECTED", "EXPIRED", "CANCELLED"].includes(status);

  return (
    <>
      <Link href="/orders" className="text-sm font-bold underline underline-offset-4">← Tất cả đơn</Link>

      <section className={`${STATUS[status].color} mt-4 rounded-[28px] border-2 border-cocoa p-6 sm:p-8`}>
        <div className="flex flex-wrap items-center gap-4">
          <SitterAvatar sitter={{ id: order.sitterId, name: order.sitterName }} className="size-16 bg-white" />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-extrabold">Đơn {order.bookingCode || order.id}</h1>
            <p className="mt-0.5">
              <Link href={`/sitters/${order.sitterId}`} className="font-bold underline underline-offset-4">{order.sitterName}</Link>
              <span className="text-cocoa/70"> · Đặt lúc {fmtDateTime(order.createdAt)}</span>
            </p>
          </div>
          <StatusChip status={status} className="bg-white text-sm" />
        </div>

        {!bad && <Stepper current={status === "COMPLETED" ? STEPS.length : STEP_OF[status]} />}

        <p className="mt-5 rounded-2xl bg-white/70 p-4 font-bold tabular-nums">{banner}</p>

        {actionError && (
          <p role="alert" className="mt-3 rounded-2xl border-2 border-alert bg-white px-4 py-3 text-sm font-bold text-alert">
            {actionError}
          </p>
        )}

        {(status === "AWAITING_PAYMENT" || canCancel || bad) && (
          <div className="mt-4 flex flex-wrap gap-3">
            {status === "AWAITING_PAYMENT" && <button type="button" onClick={() => setDialog("pay")} className={button("pink")}>Thanh toán VNPay</button>}
            {bad && <Link href="/sitters" className={button("pink")}>Tìm bảo mẫu khác</Link>}
            {canCancel && <button type="button" onClick={() => setDialog("cancel")} className={button("danger")}>Hủy đơn</button>}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-extrabold">Dịch vụ trong đơn</h2>
        <ul className="mt-4 space-y-4">
          {order.lines.map((line) => (
            <li key={line.type} className="rounded-[24px] border-2 border-cocoa/15 bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-extrabold">{serviceLabel(line.type)}</h3>
                <p className="font-bold">{formatVnd(line.subtotal)}</p>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-cocoa/80"><Icon name="calendar" className="size-4" />{lineWhen(line)}</p>
              {line.address && <p className="mt-1 flex items-center gap-1.5 text-cocoa/80"><Icon name="pin" className="size-4 shrink-0" />{placeText(line.address, line.ward, line.province)}</p>}
              <ul className="mt-3 flex flex-wrap gap-2">
                {line.pets.map((pet) => (
                  <li key={pet.id} className="flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-sm font-bold">
                    {pet.photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pet.photo} alt="" className="size-6 rounded-full border border-cocoa object-cover" />
                    )}
                    {pet.name} <span className="font-normal text-cocoa/70">· {pet.animalName || animalName(pet.animal)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[24px] bg-cream px-5 py-4">
          <p className="font-extrabold">Tổng cộng</p>
          <p className="text-right">
            <span className="font-display text-2xl font-extrabold">{formatVnd(order.total)}</span>
            <span className="block text-sm text-cocoa/70">{paid ? `Đã thanh toán qua VNPay lúc ${fmtDateTime(order.paidAt)}` : "Chưa thanh toán"}</span>
          </p>
        </div>
      </section>

      {(status === "IN_PROGRESS" || status === "COMPLETED") && (
        <section className="mt-8">
          <h2 className="text-2xl font-extrabold">Nhật ký chăm sóc</h2>
          <div className="mt-4 rounded-[24px] border-2 border-dashed border-cocoa/25 p-6 text-center text-cocoa/75">
            <Icon name="camera" className="mx-auto size-8" />
            <p className="mt-2">{order.sitterName} sẽ cập nhật ảnh và ghi chú về bé ở đây.</p>
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-2xl font-extrabold">Lịch sử đơn</h2>
        <ol className="mt-4 space-y-3 border-l-4 border-dashed border-cocoa/20 pl-5">
          {[...order.events, ...(expiredFrom ? [{ label: STATUS.EXPIRED.label, at: (expiredFrom === "AWAITING_PAYMENT" ? paymentExpiresAt(order) : responseDeadline(order)).toISOString() }] : [])].map((event, index) => (
            <li key={`${event.at}-${index}`}>
              <p className="font-bold">{event.label}</p>
              <p className="text-sm text-cocoa/65">{fmtDateTime(event.at)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Chỉ để xem thử khi chưa có khu bảo mẫu nhận đơn thật */}
      {["PENDING_SITTER", "CONFIRMED", "IN_PROGRESS"].includes(status) && (
        <section className="mt-8 rounded-[24px] border-2 border-dashed border-cocoa/30 p-5">
          <h2 className="text-lg font-extrabold">Giả lập phía bảo mẫu (chỉ để xem thử)</h2>
          <p className="mt-1 text-sm text-cocoa/70">Khu bảo mẫu chưa nhận đơn thật, dùng các nút này để đẩy đơn qua từng trạng thái.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {status === "PENDING_SITTER" && (
              <>
                <button type="button" onClick={() => runAction(() => moveOrder(order.id, "AWAITING_PAYMENT"))} className={button("mint", "sm")}>Bảo mẫu chấp nhận</button>
                <button type="button" onClick={() => runAction(() => moveOrder(order.id, "REJECTED"))} className={button("white", "sm")}>Bảo mẫu từ chối</button>
              </>
            )}
            {status === "CONFIRMED" && <button type="button" onClick={() => runAction(() => moveOrder(order.id, "IN_PROGRESS"))} className={button("mint", "sm")}>Bảo mẫu bắt đầu chăm sóc</button>}
            {status === "IN_PROGRESS" && <button type="button" onClick={() => runAction(() => moveOrder(order.id, "COMPLETED"))} className={button("mint", "sm")}>Bảo mẫu bấm hoàn thành</button>}
          </div>
        </section>
      )}

      {dialog === "pay" && (
        <PayDialog
          order={order}
          onClose={() => setDialog(null)}
          onPaid={async () => {
            const ok = await runAction(() => moveOrder(order.id, "CONFIRMED"));
            if (ok) setDialog(null);
          }}
        />
      )}
      {dialog === "cancel" && (
        <CancelDialog
          order={order}
          status={status}
          onClose={() => setDialog(null)}
          onConfirm={async ({ reason, refundBankInfo, lateCancel }) => {
            const ok = await runAction(() => moveOrder(order.id, "CANCELLED", "Bạn đã hủy đơn", { cancelReason: reason, refundBankInfo, lateCancel }));
            if (ok) setDialog(null);
          }}
        />
      )}
    </>
  );
}
