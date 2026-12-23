import Icon from "@/components/ui/Icon";
import { ORDER_STATUS } from "./orderShared";

// Nhãn trạng thái đơn: icon + chữ (không chỉ dựa vào màu)
export default function StatusBadge({ status, className = "" }) {
  const info = ORDER_STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap ${info.chip} ${className}`}>
      <Icon name={info.icon} className="size-3.5" />
      {info.label}
    </span>
  );
}
