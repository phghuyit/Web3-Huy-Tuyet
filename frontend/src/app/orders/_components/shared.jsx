import { ANIMALS } from "@/lib/mock/home";
import { fmtDate, STATUS } from "@/lib/orders";
import { SERVICE_LABELS, SERVICE_UNITS } from "@/lib/mock/sitters";

export const animalName = (id) => ANIMALS.find((item) => item.id === id)?.name ?? id;

export function StatusChip({ status, className = "" }) {
  const info = STATUS[status];
  return <span className={`${info.color} ${className} inline-block rounded-full border-2 border-cocoa px-3 py-0.5 text-xs font-extrabold whitespace-nowrap`}>{info.label}</span>;
}

// Dòng tóm tắt thời gian của một dịch vụ trong đơn
export function lineWhen(line) {
  if (line.type === "BOARDING") return `${fmtDate(line.date)} → ${fmtDate(line.endDate)} · ${line.units} ${SERVICE_UNITS.BOARDING}`;
  return `${fmtDate(line.date)} lúc ${line.time} · ${line.units} ${SERVICE_UNITS[line.type]}`;
}

export const serviceLabel = (type) => SERVICE_LABELS[type];
