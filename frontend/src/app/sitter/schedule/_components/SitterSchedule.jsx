"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { PawLoader } from "@/components/ui/States";
import { MOCK_SITTER_SCHEDULES } from "@/lib/mock/sitter";
import { useSession } from "@/lib/session";
import { btn } from "../../_components/overview/shared";
import { HeaderStat, Notice, PageHeader, SURFACE, Toggle } from "../../_components/ui";

const WEEK_HEAD = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const MONTHS_AHEAD = 2; // cho mở lịch tới hết tháng thứ 2 kể từ tháng này

const pad = (n) => String(n).padStart(2, "0");
// Khóa ngày theo giờ địa phương (không dùng toISOString để khỏi lệch múi giờ), khớp LocalDate workDate
const keyOf = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const fromKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const label = (key) => {
  const date = fromKey(key);
  return `${WEEKDAYS[date.getDay()]}, ${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
};

// TODO (nối backend): lấy lịch từ booking-service (SitterScheduleResponse), lưu bằng API tạo / sửa / xóa lịch
function initialSchedules(today) {
  return Object.fromEntries(
    MOCK_SITTER_SCHEDULES.map(({ offset, ...rest }) => {
      const workDate = keyOf(addDays(today, offset));
      return [workDate, { workDate, ...rest }];
    }),
  );
}

// Trạng thái hiển thị của một ngày
function dayState(schedule) {
  if (!schedule) return "NONE";
  if (!schedule.isAvailable) return "OFF";
  const left = schedule.boardingCapacity - schedule.boardingBooked + schedule.visitCapacity - schedule.visitBooked;
  return left > 0 ? "OPEN" : "FULL";
}

const STATE_STYLE = {
  NONE: { cell: "bg-white border-dashed border-cocoa/20", dot: "", text: "Chưa mở" },
  OPEN: { cell: "bg-mint/70 border-transparent", dot: "bg-[#5f9e52]", text: "Còn chỗ" },
  FULL: { cell: "bg-peach/80 border-transparent", dot: "bg-[#c9694c]", text: "Kín lịch" },
  OFF: { cell: "bg-[#ece6e1] border-transparent", dot: "bg-cocoa/40", text: "Nghỉ" },
};

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {["OPEN", "FULL", "OFF", "NONE"].map((state) => (
        <li key={state} className="flex items-center gap-1.5">
          <span className={`size-4 rounded-md border ${STATE_STYLE[state].cell} ${state === "NONE" ? "border-cocoa/30" : ""}`} />
          {STATE_STYLE[state].text}
        </li>
      ))}
    </ul>
  );
}

function DayCell({ date, schedule, past, today, selected, onPick }) {
  const state = dayState(schedule);
  const style = STATE_STYLE[state];
  const open = state === "OPEN" || state === "FULL";

  return (
    <button
      type="button"
      disabled={past}
      aria-pressed={selected}
      aria-label={`${label(keyOf(date))}: ${style.text}`}
      onClick={onPick}
      className={`relative flex min-h-14 flex-col rounded-2xl border p-1.5 text-left transition sm:min-h-24 sm:p-2 ${style.cell} ${
        past ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:-translate-y-0.5 hover:shadow-soft"
      } ${selected ? "border-grape! ring-2 ring-grape/40" : ""}`}
    >
      <span className="flex items-center justify-between gap-1">
        <span className={`grid size-6 place-items-center rounded-full text-sm font-extrabold ${today ? "bg-grape text-white" : ""}`}>{date.getDate()}</span>
        {selected && <Icon name="check" className="size-4 text-grape" />}
      </span>
      {/* Điện thoại: chỉ một chấm màu; màn rộng: ghi rõ số chỗ còn lại */}
      {style.dot && <span className={`mt-auto size-2 self-center rounded-full sm:hidden ${style.dot}`} />}
      <span className="mt-auto hidden text-[11px] leading-tight sm:block">
        {open ? (
          <>
            <span className="block">Tại nhà {schedule.boardingCapacity - schedule.boardingBooked}/{schedule.boardingCapacity}</span>
            <span className="block">Tận nơi {schedule.visitCapacity - schedule.visitBooked}/{schedule.visitCapacity}</span>
          </>
        ) : (
          <span className="text-cocoa/60">{style.text}</span>
        )}
      </span>
    </button>
  );
}

// title: tên sức chứa; hint: gồm những dịch vụ nào; unit: "bé" / "ca"; min: số đã có khách đặt (không giảm dưới mức này)
function Stepper({ title, hint, unit, value, min, onChange }) {
  const free = Math.max(0, value - min);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3">
      <div className="min-w-0 flex-1 basis-44">
        <p className="font-extrabold">{title}</p>
        <p className="text-xs text-cocoa/80">{hint}</p>
        <p className="mt-1 text-xs font-bold">
          {min > 0 ? `Đã có ${min} ${unit} đặt · ` : "Chưa có ai đặt · "}
          <span className={free > 0 ? "text-[#2f5d27]" : "text-alert"}>{free > 0 ? `còn trống ${free}` : "đã kín"}</span>
        </p>
        {min > 0 && value === min && <p className="mt-0.5 text-xs text-cocoa/80">Không giảm dưới {min} được vì đã có khách đặt.</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" aria-label={`Giảm ${title}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid size-9 cursor-pointer place-items-center rounded-full bg-white text-lg font-extrabold text-grape shadow-sm transition hover:bg-lilac disabled:cursor-not-allowed disabled:opacity-35">
          −
        </button>
        <output aria-live="polite" className="w-7 text-center font-display text-xl font-extrabold">{value}</output>
        <button type="button" aria-label={`Tăng ${title}`} disabled={value >= 10} onClick={() => onChange(value + 1)} className="grid size-9 cursor-pointer place-items-center rounded-full bg-white text-lg font-extrabold text-grape shadow-sm transition hover:bg-lilac disabled:cursor-not-allowed disabled:opacity-35">
          +
        </button>
      </div>
    </div>
  );
}

// Khung sửa lịch cho các ngày đang chọn. Được dựng lại (key) mỗi khi đổi ngày chọn.
function DayEditor({ keys, schedules, onSave, onRemove }) {
  const list = keys.map((key) => schedules[key]).filter(Boolean);
  const first = list[0];
  const boardingMin = Math.max(0, ...list.map((item) => item.boardingBooked));
  const visitMin = Math.max(0, ...list.map((item) => item.visitBooked));
  const hasBookings = boardingMin + visitMin > 0;

  const [available, setAvailable] = useState(first ? first.isAvailable : true);
  const [boarding, setBoarding] = useState(Math.max(first?.boardingCapacity ?? 1, boardingMin));
  const [visit, setVisit] = useState(Math.max(first?.visitCapacity ?? 2, visitMin));
  const invalid = available && boarding + visit === 0; // khớp isTotalCapacityValid của backend

  const title = keys.length === 1 ? label(keys[0]) : `${keys.length} ngày đã chọn`;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {keys.length > 1 && <p className="mt-1 text-sm text-cocoa/70">{keys.map((key) => key.slice(8, 10) + "/" + key.slice(5, 7)).join(", ")}</p>}
        {!first && keys.length === 1 && <p className="mt-1 text-sm font-bold">Ngày này chưa mở lịch, khách chưa đặt được.</p>}
        <p className="mt-1 text-sm text-cocoa/80">Đặt số bé và số ca tối đa bạn nhận trong ngày. Khách chỉ đặt được khi còn chỗ trống.</p>
      </div>

      <div className="rounded-2xl bg-cream px-4">
        <Toggle
          checked={available}
          onChange={setAvailable}
          label={available ? (keys.length > 1 ? "Nhận đơn những ngày này" : "Nhận đơn ngày này") : "Đang nghỉ"}
          description={available ? "Tắt nếu bạn bận, khách sẽ không đặt được." : "Khách không đặt được. Bật lại khi bạn rảnh."}
        />
      </div>

      {available ? (
        <div className="space-y-2">
          <Stepper title="Số bé ở nhà bạn" hint="Khách mang bé tới nhà bạn: Lưu trú qua đêm, Tắm và chăm sóc" unit="bé" value={boarding} min={boardingMin} onChange={setBoarding} />
          <Stepper title="Số ca đến nhà khách" hint="Bạn tới tận nhà khách: Dắt dạo, Ghé thăm tại nhà" unit="ca" value={visit} min={visitMin} onChange={setVisit} />
          {invalid && <p role="alert" className="pl-1 text-sm font-bold text-alert">Cần nhận ít nhất 1 bé hoặc 1 ca. Nếu muốn nghỉ, hãy tắt công tắc phía trên.</p>}
        </div>
      ) : (
        hasBookings && <p className="rounded-2xl bg-peach/50 px-4 py-3 text-sm">Ngày này đã có khách đặt. Nghỉ chỉ chặn đơn mới, các đơn đã nhận vẫn giữ nguyên.</p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={invalid}
          onClick={() => onSave({ isAvailable: available, boardingCapacity: available ? boarding : list.length ? boardingMin : 0, visitCapacity: available ? visit : list.length ? visitMin : 0 })}
          className={btn("primary")}
        >
          <Icon name="check" className="size-4" />
          Lưu lịch
        </button>
        {list.length > 0 && (
          <button type="button" disabled={hasBookings} onClick={onRemove} className={btn("outline")}>
            <Icon name="trash" className="size-4" />
            Xóa lịch
          </button>
        )}
      </div>
      {list.length > 0 && hasBookings && <p className="text-xs text-cocoa/80">Không xóa được lịch vì đã có khách đặt. Muốn ngừng nhận thêm, hãy tắt &quot;Nhận đơn&quot; rồi bấm Lưu lịch.</p>}
    </div>
  );
}

function ScheduleBoard() {
  const [today] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  const [schedules, setSchedules] = useState(() => initialSchedules(today));
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [multi, setMulti] = useState(false);
  const [selected, setSelected] = useState(() => [keyOf(today)]);
  const [message, setMessage] = useState("");
  const todayKey = keyOf(today);

  // Lưới tháng, tuần bắt đầu từ Thứ Hai
  const firstOfMonth = new Date(view.y, view.m, 1);
  const lead = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(view.y, view.m, i + 1))];

  const monthIndex = (view.y - today.getFullYear()) * 12 + view.m - today.getMonth();
  const shiftMonth = (delta) => {
    const next = new Date(view.y, view.m + delta, 1);
    setView({ y: next.getFullYear(), m: next.getMonth() });
  };

  const pick = (key) => {
    setMessage("");
    if (!multi) return setSelected([key]);
    setSelected((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key].sort()));
  };
  const pickNextWeek = () => {
    setMulti(true);
    setMessage("");
    setSelected(Array.from({ length: 7 }, (_, i) => keyOf(addDays(today, i))));
  };

  const save = (changes) => {
    setSchedules((prev) => {
      const next = { ...prev };
      selected.forEach((key) => {
        const old = prev[key] ?? { workDate: key, boardingBooked: 0, visitBooked: 0 };
        next[key] = { ...old, ...changes };
      });
      return next;
    });
    const days = selected.length === 1 ? label(selected[0]) : `${selected.length} ngày đã chọn`;
    setMessage(changes.isAvailable ? `Đã lưu. Khách có thể đặt bạn vào ${days}.` : `Đã lưu. ${days} được đánh dấu nghỉ, khách không đặt được.`);
  };
  const remove = () => {
    setSchedules((prev) => {
      const next = { ...prev };
      selected.forEach((key) => delete next[key]);
      return next;
    });
    setMessage(`Đã xóa lịch ${selected.length === 1 ? label(selected[0]) : `${selected.length} ngày đã chọn`}. Khách không còn đặt được những ngày này.`);
  };

  // Tóm tắt 7 ngày tới
  const week = Array.from({ length: 7 }, (_, i) => schedules[keyOf(addDays(today, i))]).filter((item) => item?.isAvailable);
  const boardingLeft = week.reduce((sum, item) => sum + item.boardingCapacity - item.boardingBooked, 0);
  const visitLeft = week.reduce((sum, item) => sum + item.visitCapacity - item.visitBooked, 0);

  return (
    <>
      <PageHeader icon="calendar" title="Lịch chăm sóc" description="Chọn ngày trên lịch để mở nhận khách, đặt số bé nhận tại nhà và số ca đến tận nơi. Khách chỉ đặt được những ngày bạn đã mở.">
        <ul aria-label="Tóm tắt 7 ngày tới" className="grid gap-3 sm:grid-cols-3">
          <HeaderStat icon="calendar" tone="bg-mint" value={`${week.length}/7`} label="Ngày đã mở trong 7 ngày tới" />
          <HeaderStat icon="home" tone="bg-peach" value={boardingLeft} label="Chỗ trống tại nhà bạn" />
          <HeaderStat icon="paw" tone="bg-pink" value={visitLeft} label="Ca trống đến nhà khách" />
        </ul>
      </PageHeader>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(19rem,1fr)]">
        <section aria-label="Lịch tháng" className={SURFACE}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Tháng trước" disabled={monthIndex <= 0} onClick={() => shiftMonth(-1)} className="grid size-9 cursor-pointer place-items-center rounded-full bg-cream text-grape transition hover:bg-lilac disabled:cursor-not-allowed disabled:opacity-35">
                <Icon name="chevron" className="size-4 rotate-90" />
              </button>
              <h2 className="min-w-36 text-center text-xl font-bold" aria-live="polite">Tháng {view.m + 1}/{view.y}</h2>
              <button type="button" aria-label="Tháng sau" disabled={monthIndex >= MONTHS_AHEAD} onClick={() => shiftMonth(1)} className="grid size-9 cursor-pointer place-items-center rounded-full bg-cream text-grape transition hover:bg-lilac disabled:cursor-not-allowed disabled:opacity-35">
                <Icon name="chevron" className="size-4 -rotate-90" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={pickNextWeek} className={btn("outline")}>Chọn 7 ngày tới</button>
              <button
                type="button"
                aria-pressed={multi}
                onClick={() => {
                  setMulti(!multi);
                  if (multi) setSelected((prev) => prev.slice(0, 1));
                }}
                className={btn(multi ? "soft" : "outline")}
              >
                {multi && <Icon name="check" className="size-4" />}
                Chọn nhiều ngày
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
            {WEEK_HEAD.map((day) => (
              <p key={day} className="pb-1 text-center text-xs font-extrabold text-cocoa/60">{day}</p>
            ))}
            {cells.map((date, index) => {
              if (!date) return <span key={`blank-${index}`} />;
              const key = keyOf(date);
              return (
                <DayCell key={key} date={date} schedule={schedules[key]} past={date < today} today={key === todayKey} selected={selected.includes(key)} onPick={() => pick(key)} />
              );
            })}
          </div>

          <div className="mt-4">
            <Legend />
          </div>
        </section>

        <section aria-label="Sửa lịch ngày đã chọn" className={`${SURFACE} xl:sticky xl:top-24`}>
          {message && <div className="mb-4"><Notice message={message} /></div>}
          {selected.length === 0 ? (
            <p className="py-6 text-center text-cocoa/70">Chọn một hoặc nhiều ngày trên lịch để mở hoặc sửa lịch.</p>
          ) : (
            <DayEditor key={selected.join(",")} keys={selected} schedules={schedules} onSave={save} onRemove={remove} />
          )}
        </section>
      </div>
    </>
  );
}

export default function SitterSchedule() {
  const { user } = useSession();
  // Chưa đọc xong phiên (kể cả lúc dựng trên server) thì chưa vẽ: lịch phụ thuộc ngày giờ của trình duyệt
  if (!user) return <PawLoader label="Đang tải lịch…" />;
  return <ScheduleBoard />;
}
