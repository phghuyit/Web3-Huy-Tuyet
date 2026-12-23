// Số tin của khách mà bảo mẫu chưa đọc trong một hội thoại
export const unreadOf = (conversation) => conversation.messages.filter((message) => message.from === "customer" && !message.read).length;

// Thời điểm tin cuối (để xếp hội thoại mới nhất lên đầu)
export const lastAt = (conversation) => new Date(conversation.messages.at(-1)?.at ?? 0).getTime();
