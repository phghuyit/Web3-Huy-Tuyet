"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import AcceptDialog from "../AcceptDialog";
import RejectDialog from "../RejectDialog";
import { ANIMAL_LABELS, btn, Panel, PanelEmpty, PetFace, ServiceChip, timeLeft } from "./shared";

// Đơn đang chờ bảo mẫu phản hồi. Chấp nhận / Từ chối (đều có xác nhận) hiện chỉ đổi trạng thái trên giao diện.
// TODO (nối backend): gọi API chấp nhận / từ chối đơn của booking-service
// decided: { [id]: "ACCEPTED" | "REJECTED" }, giữ ở trang cha để banner cũng đếm đúng số đơn còn chờ
export default function PendingRequests({ requests, decided, onDecide }) {
  const [now] = useState(() => Date.now());
  const [accepting, setAccepting] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [message, setMessage] = useState("");
  const waiting = requests.filter((item) => !decided[item.id]).length;

  const decide = (order, result) => {
    onDecide(order.id, result);
    setMessage(result === "ACCEPTED" ? `Đã nhận đơn ${order.id}. Đang chờ khách thanh toán.` : `Đã từ chối đơn ${order.id}. Khách sẽ được báo để chọn bảo mẫu khác.`);
  };

  return (
    <Panel id="requests" title="Đơn nhận được" icon="inbox" tone="bg-peach" count={waiting} href="/sitter/requests" subtitle="Yêu cầu mới đang chờ bạn phản hồi">
      <p role="status" className={message ? "mb-3 flex items-center gap-2 rounded-2xl bg-lilac/50 px-4 py-2.5 text-sm font-bold" : "sr-only"}>
        {message && <Icon name="check" className="size-4 shrink-0 text-grape" />}
        {message}
      </p>

      {requests.length === 0 ? (
        <PanelEmpty
          title="Chưa có đơn mới"
          action={
            <Link href="/sitter/schedule" className={btn("soft")}>
              Cập nhật lịch rảnh
            </Link>
          }
        >
          Khi khách đặt bạn, yêu cầu sẽ hiện ở đây để bạn chấp nhận hoặc từ chối.
        </PanelEmpty>
      ) : (
        <ul className="space-y-3">
          {requests.map((item) => {
            const result = decided[item.id];
            const urgent = new Date(item.deadline).getTime() - now < 60 * 60 * 1000;
            return (
              <li key={item.id} className={`rounded-[20px] p-4 transition-opacity ${result ? "bg-cream/60" : urgent ? "bg-[#fff0ee]" : "bg-cream"}`}>
                <div className="flex flex-wrap items-start gap-3">
                  <PetFace animal={item.pet.animal} photo={item.pet.photo} name={item.pet.name} className="size-14" />
                  <div className="min-w-0 flex-1 basis-44">
                    <p className="text-lg leading-snug font-extrabold">
                      Bé {item.pet.name}{" "}
                      <span className="rounded-full bg-white px-2 py-0.5 align-middle text-xs font-extrabold">{ANIMAL_LABELS[item.pet.animal]}</span>
                    </p>
                    <p className="text-sm text-cocoa/80">
                      Khách {item.customer} · {item.id}
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold">
                      <ServiceChip type={item.service} label={SERVICE_LABELS[item.service]} />
                      <span className="flex items-center gap-1">
                        <Icon name="calendar" className="size-4" />
                        {item.when}
                      </span>
                      <span className="flex items-center gap-1">
                        <Icon name="pin" className="size-4" />
                        {item.district}
                      </span>
                    </p>
                  </div>
                  <p className="ml-auto text-right">
                    <span className="block font-display text-xl font-extrabold">{formatVnd(item.total)}</span>
                    <span className="text-xs font-bold text-cocoa/80">Giá trị đơn</span>
                  </p>
                </div>

                {item.note && !result && (
                  <p className="mt-3 rounded-2xl border border-cocoa/15 bg-white px-3 py-2 text-sm">
                    <b>Khách dặn:</b> {item.note}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  {result ? (
                    <p className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold ${result === "ACCEPTED" ? "bg-mint text-[#2f5d27]" : "bg-[#ece7e2]"}`}>
                      <Icon name={result === "ACCEPTED" ? "check" : "close"} className="size-4" />
                      {result === "ACCEPTED" ? "Đã chấp nhận · chờ khách thanh toán" : "Đã từ chối"}
                    </p>
                  ) : (
                    <>
                      <p className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${urgent ? "text-alert" : "text-cocoa/80"}`}>
                        <Icon name="clock" className="size-4" />
                        {timeLeft(item.deadline, now)} để phản hồi
                      </p>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setRejecting(item)} className={btn("danger")}>
                          Từ chối
                        </button>
                        <button type="button" onClick={() => setAccepting(item)} className={btn("primary")}>
                          <Icon name="check" className="size-4" />
                          Chấp nhận
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {accepting && (
        <AcceptDialog
          order={accepting}
          onClose={() => setAccepting(null)}
          onConfirm={() => {
            decide(accepting, "ACCEPTED");
            setAccepting(null);
          }}
        />
      )}
      {rejecting && (
        <RejectDialog
          order={rejecting}
          onClose={() => setRejecting(null)}
          onConfirm={() => {
            decide(rejecting, "REJECTED");
            setRejecting(null);
          }}
        />
      )}
    </Panel>
  );
}
