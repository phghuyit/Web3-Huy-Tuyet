"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { ANIMAL_LABELS, btn, DetailRow, Panel, PanelEmpty, PetFace, ServiceChip } from "./shared";

// Trạng thái ca: nhãn + icon + màu (không dùng màu đơn độc, luôn kèm chữ và icon)
const STATUS = {
  IN_PROGRESS: { label: "Đang chăm sóc", icon: "heart", chip: "bg-mint text-[#2f5d27]", card: "bg-mint/40" },
  UPCOMING: { label: "Sắp tới", icon: "clock", chip: "bg-lilac text-grape", card: "bg-cream" },
  DONE: { label: "Đã hoàn thành", icon: "check", chip: "bg-[#ece7e2] text-cocoa", card: "bg-cream/60" },
  CANCELLED: { label: "Đã hủy", icon: "close", chip: "bg-[#fde4e1] text-alert", card: "bg-cream/60" },
};

// Thứ tự hiển thị: việc đang làm và sắp tới lên trước, đã xong / đã hủy xuống cuối
const ORDER = { IN_PROGRESS: 0, UPCOMING: 1, DONE: 2, CANCELLED: 3 };
const sortSessions = (list) => [...list].sort((a, b) => ORDER[a.status] - ORDER[b.status] || a.start.localeCompare(b.start));

function StatusChip({ status }) {
  const item = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap ${item.chip}`}>
      <Icon name={item.icon} className="size-3.5" />
      {item.label}
    </span>
  );
}

function SessionDetail({ session, onClose, onCheckIn }) {
  return (
    <Modal
      title={`Bé ${session.pet.name} · ${SERVICE_LABELS[session.service]}`}
      titleId="session-title"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className={btn("plain")}>
            Đóng
          </button>
          {session.status === "UPCOMING" && (
            <button type="button" onClick={() => onCheckIn(session)} className={btn("primary")}>
              <Icon name="check" className="size-4" />
              Check-in
            </button>
          )}
          {session.status === "IN_PROGRESS" && (
            <Link href="/sitter/journal" className={btn("primary")}>
              <Icon name="camera" className="size-4" />
              Viết nhật ký
            </Link>
          )}
        </>
      }
    >
      <div className="flex items-center gap-3">
        <PetFace animal={session.pet.animal} photo={session.pet.photo} name={session.pet.name} className="size-14" />
        <div>
          <p className="text-lg font-extrabold">Bé {session.pet.name}</p>
          <StatusChip status={session.status} />
        </div>
      </div>
      <div className="mt-3 divide-y divide-cocoa/5">
        <DetailRow icon="clock" label="Thời gian">
          {session.start} – {session.end}, hôm nay
        </DetailRow>
        <DetailRow icon="user" label="Khách hàng">
          {session.customer}
        </DetailRow>
        <DetailRow icon="paw" label="Thú cưng">
          {ANIMAL_LABELS[session.pet.animal]} · {SERVICE_LABELS[session.service]}
        </DetailRow>
        <DetailRow icon="pin" label="Địa điểm">
          {session.location}
        </DetailRow>
        <DetailRow icon="inbox" label="Mã đơn">
          {session.orderId}
        </DetailRow>
        {session.note && (
          <DetailRow icon="chat" label="Ghi chú">
            {session.note}
          </DetailRow>
        )}
      </div>
    </Modal>
  );
}

// Lịch chăm sóc hôm nay: tiến độ + danh sách ca. Check-in hiện chỉ đổi trạng thái trên giao diện.
// TODO (nối backend): check-in / check-out qua booking-service
export default function TodaySchedule({ items }) {
  const [sessions, setSessions] = useState(items);
  const [viewing, setViewing] = useState(null);
  const [message, setMessage] = useState("");

  const active = sessions.filter((item) => item.status !== "CANCELLED");
  const done = active.filter((item) => item.status === "DONE").length;
  const percent = active.length ? Math.round((done / active.length) * 100) : 0;

  const checkIn = (session) => {
    setSessions((prev) => prev.map((item) => (item.id === session.id ? { ...item, status: "IN_PROGRESS" } : item)));
    setViewing(null);
    setMessage(`Đã check-in ca của bé ${session.pet.name}. Nhớ cập nhật nhật ký cho khách nhé!`);
  };

  return (
    <Panel id="today" title="Lịch chăm sóc hôm nay" icon="calendar" tone="bg-lilac" href="/sitter/schedule" subtitle={`${active.length} ca · ${sessions.length - active.length} ca đã hủy`}>
      {sessions.length === 0 ? (
        <PanelEmpty
          title="Hôm nay rảnh rang!"
          action={
            <Link href="/sitter/schedule" className={btn("soft")}>
              Mở thêm lịch rảnh
            </Link>
          }
        >
          Bạn không có ca chăm sóc nào hôm nay. Mở thêm lịch rảnh để khách dễ đặt bạn hơn.
        </PanelEmpty>
      ) : (
        <>
          <div className="mb-4 rounded-[20px] bg-cream p-4">
            <div className="flex items-center justify-between text-sm font-bold">
              <span>Tiến độ hôm nay</span>
              <span>
                {done}/{active.length} ca hoàn thành
              </span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ lịch chăm sóc hôm nay">
              <div className="h-full rounded-full bg-grape transition-[width] duration-500" style={{ width: `${percent}%` }} />
            </div>
          </div>

          <p role="status" className={message ? "mb-3 flex items-center gap-2 rounded-2xl bg-mint/60 px-4 py-2.5 text-sm font-bold" : "sr-only"}>
            {message && <Icon name="check" className="size-4 shrink-0" />}
            {message}
          </p>

          <ul className="space-y-3">
            {sortSessions(sessions).map((item) => {
              const status = STATUS[item.status];
              const closed = item.status === "DONE" || item.status === "CANCELLED";
              return (
                <li key={item.id} className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] p-3 sm:p-4 ${status.card}`}>
                  {/* Giờ */}
                  <div className={`w-14 shrink-0 text-center ${closed ? "opacity-70" : ""}`}>
                    <p className={`font-display text-lg leading-tight font-extrabold ${item.status === "CANCELLED" ? "line-through" : ""}`}>{item.start}</p>
                    <p className="text-xs font-bold text-cocoa/80">đến {item.end}</p>
                  </div>

                  {/* Bé + thông tin */}
                  <div className={`flex min-w-0 flex-1 basis-44 items-center gap-3 ${closed ? "opacity-70" : ""}`}>
                    <PetFace animal={item.pet.animal} photo={item.pet.photo} name={item.pet.name} className="size-12" />
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-extrabold">Bé {item.pet.name}</span>
                        <StatusChip status={item.status} />
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                        <ServiceChip type={item.service} label={SERVICE_LABELS[item.service]} />
                        <span className="text-cocoa/80">Khách {item.customer}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs font-bold text-cocoa/80">
                        <Icon name="pin" className="size-3.5 shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    </div>
                  </div>

                  {/* Thao tác */}
                  <div className="ml-auto flex shrink-0 gap-2">
                    <button type="button" onClick={() => setViewing(item)} className={btn("plain")} aria-label={`Xem chi tiết ca của bé ${item.pet.name}`}>
                      <Icon name="eye" className="size-4" />
                      <span className="hidden sm:inline">Chi tiết</span>
                    </button>
                    {item.status === "UPCOMING" && (
                      <button type="button" onClick={() => checkIn(item)} className={btn("primary")}>
                        <Icon name="check" className="size-4" />
                        Check-in
                      </button>
                    )}
                    {item.status === "IN_PROGRESS" && (
                      <Link href="/sitter/journal" className={btn("primary")}>
                        <Icon name="camera" className="size-4" />
                        Viết nhật ký
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {viewing && <SessionDetail session={viewing} onClose={() => setViewing(null)} onCheckIn={checkIn} />}
    </Panel>
  );
}
