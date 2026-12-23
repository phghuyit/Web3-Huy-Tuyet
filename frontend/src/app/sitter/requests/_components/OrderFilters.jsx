import Icon from "@/components/ui/Icon";
import { SERVICE_LABELS } from "@/lib/mock/sitters";

export const TIME_RANGES = [
  { id: "ALL", label: "Mọi thời gian" },
  { id: "TODAY", label: "Hôm nay" },
  { id: "NEXT7", label: "7 ngày tới" },
  { id: "NEXT30", label: "30 ngày tới" },
  { id: "PAST30", label: "30 ngày qua" },
];

export const SORTS = [
  { id: "NEWEST", label: "Đơn mới nhất" },
  { id: "DEADLINE", label: "Hạn phản hồi gần nhất" },
  { id: "START", label: "Ngày chăm sóc gần nhất" },
];

export const EMPTY_FILTERS = { query: "", service: "ALL", range: "ALL", sort: "NEWEST" };

const FIELD = "h-11 w-full cursor-pointer rounded-full bg-cream pr-9 pl-4 text-sm font-bold text-cocoa outline-none transition focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-grape";

function Select({ label, icon, value, options, onChange }) {
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <Icon name={icon} className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-grape" />
      <select value={value} onChange={(event) => onChange(event.target.value)} className={`${FIELD} appearance-none pl-9`}>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevron" className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-cocoa/70" />
    </label>
  );
}

// Ô tìm kiếm + lọc dịch vụ + khoảng thời gian + sắp xếp, gọn trong 1 thẻ
export default function OrderFilters({ filters, onChange, resultCount, active }) {
  const set = (key) => (value) => onChange({ ...filters, [key]: value });
  const services = [{ id: "ALL", label: "Tất cả dịch vụ" }, ...Object.entries(SERVICE_LABELS).map(([id, label]) => ({ id, label }))];

  return (
    <div role="search" className="rounded-[24px] bg-white p-3 shadow-soft sm:p-4">
      <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <label className="relative block min-w-0 sm:col-span-3 xl:col-span-1">
          <span className="sr-only">Tìm đơn</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-grape" />
          <input
            type="search"
            value={filters.query}
            onChange={(event) => set("query")(event.target.value)}
            placeholder="Tên bé, tên khách, mã đơn"
            className={`${FIELD} cursor-text pl-10 placeholder:font-normal placeholder:text-cocoa/60`}
          />
        </label>
        <Select label="Loại dịch vụ" icon="tag" value={filters.service} options={services} onChange={set("service")} />
        <Select label="Khoảng thời gian chăm sóc" icon="calendar" value={filters.range} options={TIME_RANGES} onChange={set("range")} />
        <Select label="Sắp xếp" icon="sort" value={filters.sort} options={SORTS} onChange={set("sort")} />
      </div>
      {active && (
        <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 px-2 text-sm">
          <span className="font-bold text-cocoa/80">Tìm thấy {resultCount} đơn phù hợp</span>
          <button type="button" onClick={() => onChange({ ...EMPTY_FILTERS, sort: filters.sort })} className="cursor-pointer font-extrabold text-grape underline-offset-2 hover:underline">
            Xóa bộ lọc
          </button>
        </p>
      )}
    </div>
  );
}
