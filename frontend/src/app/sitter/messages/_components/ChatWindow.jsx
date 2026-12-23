"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import Photo, { initials } from "@/components/ui/Photo";
import { QUICK_EMOJIS } from "@/lib/mock/sitterMessages";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import StatusBadge from "../../_components/StatusBadge";
import { tabOfStatus } from "../../_components/orderShared";
import { fmtClock, fmtDayLabel } from "../../_components/format";
import { PetFace } from "../../_components/overview/shared";

// Ô soạn tin: nhập chữ (Enter gửi, Shift+Enter xuống dòng), đính kèm ảnh, chèn biểu tượng cảm xúc
function Composer({ onSend, sending }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null); // { url, name }
  const [emojiOpen, setEmojiOpen] = useState(false);
  const fileRef = useRef(null);
  const textRef = useRef(null);
  const canSend = (text.trim() || image) && !sending;

  const send = () => {
    if (!canSend) return;
    onSend({ text: text.trim(), image: image?.url });
    setText("");
    setImage(null);
    setEmojiOpen(false);
    textRef.current?.focus();
  };

  const pickImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    // TODO (nối backend): tải ảnh lên máy chủ rồi gửi đường dẫn; hiện chỉ xem trước trên trình duyệt này
    setImage({ url: URL.createObjectURL(file), name: file.name });
  };

  return (
    <div className="border-t border-cocoa/10 p-3 sm:p-4">
      {image && (
        <div className="mb-2 flex items-center gap-2 rounded-2xl bg-cream p-2">
          <Photo src={image.url} alt="Ảnh sắp gửi" className="size-14 rounded-xl" />
          <span className="min-w-0 flex-1 truncate text-sm font-bold">{image.name}</span>
          <button type="button" onClick={() => setImage(null)} aria-label="Bỏ ảnh đính kèm" className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-white">
            <Icon name="close" className="size-4" />
          </button>
        </div>
      )}
      {emojiOpen && (
        <div role="group" aria-label="Chọn biểu tượng cảm xúc" className="mb-2 flex flex-wrap gap-1 rounded-2xl bg-cream p-2">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                setText((prev) => prev + emoji);
                textRef.current?.focus();
              }}
              className="grid size-10 cursor-pointer place-items-center rounded-xl text-xl transition hover:bg-white"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-end gap-2">
        <input ref={fileRef} type="file" accept="image/*" onChange={pickImage} className="sr-only" tabIndex={-1} aria-hidden="true" />
        <button type="button" onClick={() => fileRef.current?.click()} aria-label="Đính kèm hình ảnh" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-cream text-grape transition hover:bg-lilac">
          <Icon name="image" className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => setEmojiOpen((open) => !open)}
          aria-label="Biểu tượng cảm xúc"
          aria-expanded={emojiOpen}
          className={`hidden size-11 shrink-0 cursor-pointer place-items-center rounded-full text-grape transition hover:bg-lilac sm:grid ${emojiOpen ? "bg-lilac" : "bg-cream"}`}
        >
          <Icon name="smile" className="size-5" />
        </button>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Nội dung tin nhắn</span>
          <textarea
            ref={textRef}
            rows={1}
            value={text}
            maxLength={1000}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send();
              }
            }}
            placeholder="Nhập tin nhắn…"
            className="block max-h-32 min-h-11 w-full resize-none rounded-[22px] bg-cream px-4 py-2.5 text-sm outline-none [field-sizing:content] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-grape"
          />
        </label>
        <button
          type="button"
          onClick={send}
          disabled={!canSend}
          aria-label="Gửi tin nhắn"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-grape text-white transition hover:bg-[#4b3790] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon name="send" className="size-5" />
        </button>
      </div>
    </div>
  );
}

// Cột phải: đầu khung (khách, bé, đơn liên quan) + lịch sử + ô soạn tin
export default function ChatWindow({ conversation, onSend, onBack, now }) {
  const listRef = useRef(null);
  const [sending, setSending] = useState(false);
  const count = conversation.messages.length;

  // Mở hội thoại / có tin mới: cuộn xuống cuối
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [conversation.id, count]);

  const send = async (message) => {
    setSending(true);
    try {
      await onSend(message);
    } finally {
      setSending(false);
    }
  };

  // Gom tin theo ngày để chèn mốc "Hôm nay", "Hôm qua"...
  const groups = [];
  conversation.messages.forEach((message) => {
    const label = fmtDayLabel(message.at, now);
    if (groups.at(-1)?.label !== label) groups.push({ label, items: [] });
    groups.at(-1).items.push(message);
  });

  const { customer, pet, booking } = conversation;

  return (
    <section aria-label={`Trò chuyện với ${customer.name}`} className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-cocoa/10 p-3 sm:p-4">
        <button type="button" onClick={onBack} aria-label="Quay lại danh sách" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-cream md:hidden">
          <Icon name="back" className="size-5" />
        </button>
        <span className="relative shrink-0">
          <Photo src={customer.photo} alt="" fallbackText={initials(customer.name)} className="size-11 rounded-full" />
          {customer.online && <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-[#4caf50]" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-extrabold">{customer.name}</h2>
          <p className="truncate text-xs font-bold text-cocoa/75">{customer.online ? "Đang hoạt động" : "Không hoạt động"} · Bé {pet.name}</p>
        </div>
        <Link href={`/sitter/requests?tab=${tabOfStatus(booking.status)}`} className="hidden shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold text-grape transition hover:bg-lilac/50 sm:inline-flex">
          Xem đơn
          <Icon name="arrow" className="size-4" />
        </Link>
      </header>

      {/* Đơn liên quan */}
      <div className="flex flex-wrap items-center gap-3 bg-cream/70 px-3 py-2.5 sm:px-4">
        <PetFace animal={pet.animal} photo={pet.photo} name={pet.name} className="size-9" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-bold">
            {SERVICE_LABELS[booking.service]} · Bé {pet.name}
          </p>
          <p className="truncate text-xs text-cocoa/75">
            Mã {booking.id} · {booking.when}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-5" aria-live="polite">
        {groups.map((group) => (
          <div key={group.label} className="space-y-2">
            <p className="text-center">
              <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-cocoa/75">{group.label}</span>
            </p>
            {group.items.map((message) => {
              const mine = message.from === "sitter";
              return (
                <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] sm:max-w-[70%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
                    <div className={`rounded-[20px] px-4 py-2.5 text-sm leading-relaxed ${mine ? "rounded-br-md bg-[#dcd0ff] text-cocoa" : "rounded-bl-md bg-[#f6f1fe] text-cocoa"}`}>
                      {message.image && <Photo src={message.image} alt="Ảnh gửi kèm" className={`mb-1.5 block max-h-56 w-full rounded-2xl ${message.text ? "" : "-mb-0.5"}`} />}
                      {message.text && <p className="break-words whitespace-pre-wrap">{message.text}</p>}
                    </div>
                    <span className="mt-1 px-1 text-[11px] font-bold text-cocoa/65">
                      {fmtClock(message.at)}
                      {mine && message.pending ? " · Đang gửi…" : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <p className="px-4 pt-1 text-center text-[11px] text-cocoa/70">Bản giao diện: chưa kết nối máy chủ chat, tin bạn gửi chỉ hiện trên trình duyệt này.</p>
      <Composer onSend={send} sending={sending} />
    </section>
  );
}
