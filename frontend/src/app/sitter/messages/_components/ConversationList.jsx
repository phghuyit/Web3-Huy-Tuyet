import Photo, { initials } from "@/components/ui/Photo";
import { FilterPills, SearchInput } from "../../_components/ui";
import { fmtShort } from "../../_components/format";
import { unreadOf } from "./chatShared";

// Cột trái: tìm kiếm + lọc + danh sách hội thoại
export default function ConversationList({ conversations, total, selectedId, onSelect, query, onQuery, filter, onFilter, counts, now }) {
  return (
    <div className="flex min-h-0 flex-col">
      <div className="space-y-3 p-4">
        <SearchInput value={query} onChange={onQuery} placeholder="Tìm tên khách hoặc tên bé" label="Tìm cuộc trò chuyện" />
        <FilterPills
          name="chat-filter"
          wrap={false}
          label="Lọc cuộc trò chuyện"
          value={filter}
          onChange={onFilter}
          options={[
            { id: "ALL", label: "Tất cả", count: counts.ALL },
            { id: "UNREAD", label: "Chưa đọc", count: counts.UNREAD },
            { id: "READ", label: "Đã đọc", count: counts.READ },
          ]}
        />
      </div>

      {conversations.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-cocoa/80">{total === 0 ? "Bạn chưa có cuộc trò chuyện nào." : "Không có cuộc trò chuyện phù hợp."}</p>
      ) : (
        <ul aria-label="Danh sách cuộc trò chuyện" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
          {conversations.map((item) => {
            const last = item.messages.at(-1);
            const unread = unreadOf(item);
            const selected = item.id === selectedId;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelect(item.id)}
                  aria-current={selected ? "true" : undefined}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-[18px] px-3 py-3 text-left transition ${selected ? "bg-lilac" : "hover:bg-cream"}`}
                >
                  <span className="relative shrink-0">
                    <Photo src={item.customer.photo} alt="" fallbackText={initials(item.customer.name)} className="size-12 rounded-full" />
                    {item.customer.online && <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-white bg-[#4caf50]" title="Đang hoạt động" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate ${unread ? "font-extrabold" : "font-bold"}`}>{item.customer.name}</span>
                      <span className={`shrink-0 text-xs ${unread ? "font-extrabold text-grape" : "text-cocoa/70"}`}>{fmtShort(last.at, now)}</span>
                    </span>
                    <span className="block truncate text-xs font-bold text-cocoa/70">Bé {item.pet.name}</span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                      <span className={`truncate text-sm ${unread ? "font-bold text-cocoa" : "text-cocoa/75"}`}>
                        {last.from === "sitter" && "Bạn: "}
                        {last.text || "📷 Hình ảnh"}
                      </span>
                      {unread > 0 && (
                        <span className="grid min-w-5 shrink-0 place-items-center rounded-full bg-alert px-1.5 text-xs leading-5 font-extrabold text-white">
                          <span className="sr-only">Chưa đọc: </span>
                          {unread}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
