"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { PawLoader } from "@/components/ui/States";
import { button } from "@/components/ui/button";
import { getVnpayReturn } from "@/lib/api/paymentApi";
import { formatVnd } from "@/lib/mock/home";
import { useOrders } from "@/lib/orders";
import { useSession } from "@/lib/session";

const RETRY_MS = 2000;
const MAX_TRIES = 10;

const REFUND_TEXT = "PawMew đã nhận được tiền và đã tạo yêu cầu hoàn lại toàn bộ cho bạn.";
const VIEWS = {
  SUCCESS: { title: "Thanh toán thành công", text: "Lịch của bạn đã được chốt. Hẹn gặp bé nhé!", color: "bg-mint", icon: "check" },
  FAILED: { title: "Thanh toán không thành công", text: "Đơn chưa được thanh toán. Bạn có thể thử lại khi đơn còn được giữ chỗ.", color: "bg-[#fde4e1]", icon: "close" },
  PENDING: { title: "Đang chờ VNPay xác nhận", text: "PawMew chưa nhận được kết quả từ VNPay. Đừng thanh toán lại, hãy kiểm tra lại sau ít phút.", color: "bg-peach", icon: "clock" },
  DUPLICATE: { title: "Đơn này đã được thanh toán trước đó", text: REFUND_TEXT, color: "bg-lilac", icon: "swap" },
  ORPHANED: { title: "Đơn đã hủy hoặc hết hạn", text: REFUND_TEXT, color: "bg-lilac", icon: "swap" },
  ERROR: { title: "Chưa kiểm tra được kết quả", text: "", color: "bg-[#fde4e1]", icon: "alert" },
};

export default function PaymentResult() {
  const query = useSearchParams().toString();
  const { user } = useSession();
  const { ready, fetchOrderById } = useOrders();
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);
  const [round, setRound] = useState(0);

  // IPN có thể tới sau khi khách quay về, nên hỏi lại vài lần khi VNPay báo thành công mà hệ thống chưa ghi nhận
  useEffect(() => {
    let active = true;
    let timer;
    const check = async (tries) => {
      try {
        const data = await getVnpayReturn(query);
        if (!active) return;
        setResult(data);
        setError("");
        if (data.status === "PENDING" && data.vnpResponseCode === "00" && tries < MAX_TRIES) {
          timer = setTimeout(() => check(tries + 1), RETRY_MS);
          return;
        }
      } catch (err) {
        if (!active) return;
        setError(err.message);
      }
      setChecking(false);
    };
    check(1);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, round]);

  // Cập nhật đơn đang lưu trong app để mở chi tiết đơn là thấy trạng thái mới
  const settledBookingId = !checking && result ? result.bookingId : null;
  useEffect(() => {
    if (user && ready && settledBookingId) fetchOrderById(settledBookingId).catch(() => {});
  }, [user, ready, settledBookingId, fetchOrderById]);

  if (checking) return <PawLoader label="Đang kiểm tra thanh toán…" />;

  // Khách bấm hủy: VNPay báo mã khác 00, không cần chờ IPN mới kết luận
  const failedAtVnpay = result?.status === "PENDING" && result.vnpResponseCode !== "00";
  const key = error ? "ERROR" : failedAtVnpay ? "FAILED" : result.status;
  const view = VIEWS[key];

  return (
    <section role="status" className={`${view.color} rounded-[28px] border-2 border-cocoa p-6 text-center sm:p-10`}>
      <span className="mx-auto grid size-16 place-items-center rounded-full border-2 border-cocoa bg-white shadow-pop">
        <Icon name={view.icon} className="size-8" />
      </span>
      <h1 className="mt-5 text-3xl font-extrabold">{view.title}</h1>
      <p className="mt-2">{error || view.text}</p>

      {result && (
        <dl className="mt-6 space-y-2 rounded-2xl bg-white/70 p-4 text-left">
          <div className="flex justify-between gap-4"><dt className="text-cocoa/70">Mã đơn</dt><dd className="font-bold">{result.bookingCode}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-cocoa/70">Số tiền</dt><dd className="font-bold">{formatVnd(result.amount)}</dd></div>
        </dl>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {(key === "PENDING" || key === "ERROR") && (
          <button type="button" onClick={() => { setChecking(true); setRound((n) => n + 1); }} className={button("pink")}>Kiểm tra lại</button>
        )}
        <Link href={result ? `/orders/${result.bookingId}` : "/orders"} className={button("white")}>{result ? "Xem đơn" : "Đơn của tôi"}</Link>
      </div>
    </section>
  );
}
