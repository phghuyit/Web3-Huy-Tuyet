"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PawLoader } from "@/components/ui/States";
import { markConversationRead, sendMessage, useSitterMessages } from "@/lib/api/sitterApi";
import { useSession } from "@/lib/session";
import { DataState, EmptyMascot, normalize, PageHeader } from "../../_components/ui";
import { lastAt, unreadOf } from "./chatShared";
import ChatWindow from "./ChatWindow";
import ConversationList from "./ConversationList";

// Trang Tin nhắn: danh sách hội thoại (trái) + khung chat (phải). Điện thoại: hiện một bên một lúc.
export default function SitterMessages() {
  const { user } = useSession();
  const { status, data, reload } = useSitterMessages();
  // ?booking=BK-... mở thẳng hội thoại của đơn đó (từ nút "Nhắn khách" ở trang Đơn nhận được)
  const bookingId = useSearchParams().get("booking");
  // Thời gian hiển thị phụ thuộc giờ trình duyệt: chờ đọc xong phiên mới vẽ
  if (!user) return <PawLoader label="Đang tải tin nhắn…" />;
  return (
    <DataState status={status} reload={reload} label="Đang tải tin nhắn…">
      <MessagesBoard initial={data.conversations} bookingId={bookingId} />
    </DataState>
  );
}

function MessagesBoard({ initial, bookingId }) {
  // Mở sẵn từ ?booking=: hội thoại đó coi như đã đọc
  const [selectedId, setSelectedId] = useState(() => initial.find((item) => item.booking.id === bookingId)?.id ?? null);
  const [conversations, setConversations] = useState(() =>
    initial.map((item) => (item.id === selectedId ? { ...item, messages: item.messages.map((message) => ({ ...message, read: true })) } : item)),
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  // Mở hội thoại → đánh dấu đã đọc các tin của khách
  const readAll = (id) =>
    setConversations((prev) => prev.map((item) => (item.id === id ? { ...item, messages: item.messages.map((message) => ({ ...message, read: true })) } : item)));

  const select = (id) => {
    setSelectedId(id);
    readAll(id);
    markConversationRead(id); // TODO (nối backend): API đánh dấu đã đọc
  };

  const send = async ({ text, image }) => {
    const draft = { id: `draft-${Date.now()}`, from: "sitter", text, image, at: new Date().toISOString(), read: true, pending: true };
    setConversations((prev) => prev.map((item) => (item.id === selectedId ? { ...item, messages: [...item.messages, draft] } : item)));
    const saved = await sendMessage(selectedId, draft);
    setConversations((prev) =>
      prev.map((item) => (item.id === selectedId ? { ...item, messages: item.messages.map((message) => (message.id === draft.id ? { ...saved, pending: false } : message)) } : item)),
    );
  };

  const sorted = useMemo(() => [...conversations].sort((a, b) => lastAt(b) - lastAt(a)), [conversations]);
  const q = normalize(query.trim());
  const searched = sorted.filter((item) => !q || normalize(`${item.customer.name} ${item.pet.name}`).includes(q));
  const counts = {
    ALL: searched.length,
    UNREAD: searched.filter((item) => unreadOf(item) > 0).length,
    READ: searched.filter((item) => unreadOf(item) === 0).length,
  };
  const shown = searched.filter((item) => (filter === "UNREAD" ? unreadOf(item) > 0 : filter === "READ" ? unreadOf(item) === 0 : true));
  const unreadMessages = conversations.reduce((sum, item) => sum + unreadOf(item), 0);
  const selected = conversations.find((item) => item.id === selectedId);

  return (
    <div className="space-y-5">
      <PageHeader
        icon="chat"
        title="Tin nhắn"
        description="Trò chuyện với khách hàng về lịch chăm sóc và tình hình của các bé."
        actions={
          <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold ${unreadMessages ? "bg-grape text-white" : "bg-white/85"}`}>
            {unreadMessages ? `${unreadMessages} tin chưa đọc` : "Đã đọc hết tin nhắn"}
          </span>
        }
      />

      <div className="grid h-[calc(100dvh-14rem)] min-h-[34rem] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[24px] bg-white shadow-soft md:grid-cols-[minmax(250px,320px)_minmax(0,1fr)]">
        {/* Điện thoại: đang mở chat thì ẩn danh sách */}
        <div className={`min-h-0 flex-col border-cocoa/10 md:flex md:border-r ${selected ? "hidden" : "flex"}`}>
          <ConversationList
            conversations={shown}
            total={conversations.length}
            selectedId={selectedId}
            onSelect={select}
            query={query}
            onQuery={setQuery}
            filter={filter}
            onFilter={setFilter}
            counts={counts}
            now={now}
          />
        </div>
        <div className={`min-h-0 flex-col md:flex ${selected ? "flex" : "hidden"}`}>
          {selected ? (
            <ChatWindow conversation={selected} onSend={send} onBack={() => setSelectedId(null)} now={now} />
          ) : (
            <div className="grid flex-1 place-items-center">
              <EmptyMascot title={conversations.length ? "Chọn một cuộc trò chuyện để bắt đầu nhé!" : "Bạn chưa có cuộc trò chuyện nào."}>
                {conversations.length ? "Tin nhắn của khách về lịch chăm sóc và các bé sẽ hiện ở đây." : "Khi khách đặt lịch, bạn có thể nhắn tin trao đổi với họ tại đây."}
              </EmptyMascot>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
