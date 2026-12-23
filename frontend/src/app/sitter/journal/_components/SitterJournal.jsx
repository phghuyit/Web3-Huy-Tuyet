"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import { petPhoto } from "@/lib/mock/photos";
import { MOCK_SITTER_TODAY } from "@/lib/mock/sitter";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { ANIMAL_LABELS, btn, PetFace, ServiceChip } from "../../_components/overview/shared";
import { JOURNAL_SAMPLES } from "../_data/journal";

const TYPES = {
  CHECK_IN: { label: "Check-in", icon: "check", tone: "bg-mint text-[#2f5d27]" },
  UPDATE: { label: "Cập nhật chăm sóc", icon: "heart", tone: "bg-lilac/70 text-grape" },
  CHECK_OUT: { label: "Check-out", icon: "home", tone: "bg-peach text-cocoa" },
};

const TABS = [
  { value: "ALL", label: "Tất cả" },
  { value: "PUBLISHED", label: "Đã đăng" },
  { value: "DRAFT", label: "Bản nháp" },
];

function TypeChip({ type }) {
  const item = TYPES[type] ?? TYPES.UPDATE;
  return <span className={"inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold " + item.tone}><Icon name={item.icon} className="size-3.5" />{item.label}</span>;
}

function StatusChip({ status }) {
  return <span className={"rounded-full px-2.5 py-1 text-xs font-extrabold " + (status === "DRAFT" ? "bg-[#f4e9dc] text-[#78533c]" : "bg-mint/70 text-[#2f5d27]")}>{status === "DRAFT" ? "Bản nháp" : "Đã đăng"}</span>;
}

function dateLabel(entry) {
  if (entry.createdAt) return new Date(entry.createdAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
  if (entry.dayOffset === 0) return "Hôm nay · " + entry.time;
  if (entry.dayOffset === 1) return "Hôm qua · " + entry.time;
  return entry.dayOffset + " ngày trước · " + entry.time;
}

function EntryPhoto({ entry, className = "" }) {
  const [failed, setFailed] = useState(false);
  const photo = entry.photo || petPhoto(entry.pet.name, 640);
  return (
    <div className={"overflow-hidden rounded-2xl bg-lilac/60 " + className}>
      {photo && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh mẫu và ảnh xem trước từ thiết bị
        <img src={photo} alt={"Ảnh bé " + entry.pet.name} onError={() => setFailed(true)} className="size-full object-cover" />
      ) : (
        <div className="grid size-full min-h-20 place-items-center"><PetFace animal={entry.pet.animal} className="size-16" /></div>
      )}
    </div>
  );
}

function EntryCard({ entry, onOpen }) {
  return (
    <article className="rounded-[20px] border border-cocoa/10 bg-cream/45 p-3 sm:p-4">
      <div className="flex items-start gap-3 sm:gap-4">
        <EntryPhoto entry={entry} className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5"><TypeChip type={entry.type} /><StatusChip status={entry.status} /></div>
          <h3 className="mt-2 text-lg leading-snug font-extrabold">{entry.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cocoa/75">
            <span className="inline-flex items-center gap-1"><Icon name="paw" className="size-4" />Bé {entry.pet.name}</span>
            <span className="inline-flex items-center gap-1"><Icon name="clock" className="size-4" />{dateLabel(entry)}</span>
          </p>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-cocoa/85">{entry.body}</p>
      <div className="mt-3 flex justify-end border-t border-cocoa/10 pt-2">
        <button type="button" onClick={() => onOpen(entry)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-sm font-extrabold text-grape hover:bg-lilac/40">
          <Icon name={entry.status === "DRAFT" ? "edit" : "eye"} className="size-4" />
          {entry.status === "DRAFT" ? "Chỉnh bản nháp" : "Xem nhật ký"}
        </button>
      </div>
    </article>
  );
}

function SessionCard({ session, onCreate }) {
  return (
    <li className="rounded-[20px] bg-cream p-4">
      <div className="flex items-center gap-3">
        <PetFace animal={session.pet.animal} photo={session.pet.photo} name={session.pet.name} className="size-11" />
        <div className="min-w-0">
          <p className="font-extrabold">Bé {session.pet.name}</p>
          <p className="text-xs text-cocoa/75">{session.start} – {session.end}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <ServiceChip type={session.service} label={SERVICE_LABELS[session.service]} />
        <span className={"rounded-full px-2.5 py-1 text-xs font-bold " + (session.status === "IN_PROGRESS" ? "bg-mint text-[#2f5d27]" : "bg-white text-cocoa/75")}>{session.status === "IN_PROGRESS" ? "Đang chăm sóc" : "Đã hoàn thành"}</span>
      </div>
      <button type="button" onClick={() => onCreate(session)} className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-extrabold text-grape hover:underline">
        <Icon name="edit" className="size-4" />Viết nhật ký
      </button>
    </li>
  );
}

function EntryEditor({ entry, session, sessions, onClose, onSave }) {
  const initialSession = sessions.find(item => item.id === entry?.sessionId) ?? session ?? sessions[0];
  const [sessionId, setSessionId] = useState(initialSession?.id ?? "");
  const [type, setType] = useState(entry?.type ?? "UPDATE");
  const [title, setTitle] = useState(entry?.title ?? "");
  const [body, setBody] = useState(entry?.body ?? "");
  const [photo, setPhoto] = useState(entry?.photo ?? "");
  const [error, setError] = useState("");
  const selected = sessions.find(item => item.id === sessionId);

  function readPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError("Chọn ảnh có dung lượng tối đa 5 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { setPhoto(String(reader.result)); setError(""); };
    reader.onerror = () => setError("Không đọc được ảnh. Vui lòng thử lại.");
    reader.readAsDataURL(file);
  }

  function save(status) {
    if (!selected || !title.trim() || !body.trim()) {
      setError("Vui lòng chọn ca chăm sóc, nhập tiêu đề và nội dung.");
      return;
    }
    onSave({ ...entry, sessionId, pet: selected.pet, type, title: title.trim(), body: body.trim(), photo, status, createdAt: new Date().toISOString() });
  }

  return (
    <Modal title={entry ? "Chỉnh sửa nhật ký" : "Viết nhật ký chăm sóc"} titleId="journal-editor" tone="bg-lilac" onClose={onClose}>
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); save("PUBLISHED"); }}>
        <label className="block text-sm font-extrabold">Ca chăm sóc
          <select value={sessionId} onChange={event => setSessionId(event.target.value)} className="mt-1.5 w-full rounded-2xl border border-cocoa/25 bg-white px-3 py-2.5 font-medium">
            {sessions.map(item => <option key={item.id} value={item.id}>Bé {item.pet.name} · {SERVICE_LABELS[item.service]} · {item.start}</option>)}
          </select>
        </label>
        <label className="block text-sm font-extrabold">Loại nhật ký
          <select value={type} onChange={event => setType(event.target.value)} className="mt-1.5 w-full rounded-2xl border border-cocoa/25 bg-white px-3 py-2.5 font-medium">
            {Object.entries(TYPES).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
          </select>
        </label>
        <label className="block text-sm font-extrabold">Tiêu đề
          <input autoFocus value={title} onChange={event => setTitle(event.target.value)} maxLength={100} placeholder="Ví dụ: Bé đã ăn sáng và chơi vui vẻ" className="mt-1.5 w-full rounded-2xl border border-cocoa/25 bg-white px-3 py-2.5 font-medium" />
        </label>
        <label className="block text-sm font-extrabold">Nội dung gửi khách
          <textarea value={body} onChange={event => setBody(event.target.value)} rows={4} maxLength={1500} placeholder="Chia sẻ tình trạng ăn uống, vận động và tâm trạng của bé..." className="mt-1.5 w-full resize-y rounded-2xl border border-cocoa/25 bg-white px-3 py-2.5 font-medium" />
        </label>
        <label className="block text-sm font-extrabold">Ảnh đính kèm <span className="font-normal text-cocoa/70">(tùy chọn, tối đa 5 MB)</span>
          <input type="file" accept="image/*" onChange={readPhoto} className="mt-1.5 block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-lilac/70 file:px-3 file:py-2 file:font-bold file:text-grape" />
        </label>
        {photo && <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="Ảnh xem trước" className="size-20 rounded-xl object-cover" />
          <button type="button" onClick={() => setPhoto("")} className="cursor-pointer text-sm font-bold text-grape">Gỡ ảnh</button>
        </div>}
        {error && <p role="alert" className="text-sm font-bold text-alert">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2 border-t border-cocoa/10 pt-4">
          <button type="button" onClick={onClose} className={btn("plain")}>Hủy</button>
          <button type="button" onClick={() => save("DRAFT")} className={btn("outline")}>Lưu nháp</button>
          <button type="submit" className={btn("primary")}><Icon name="send" className="size-4" />Đăng nhật ký</button>
        </div>
      </form>
    </Modal>
  );
}

function EntryDetail({ entry, onClose }) {
  return (
    <Modal title="Chi tiết nhật ký" titleId="journal-detail" tone="bg-lilac" onClose={onClose} footer={<button type="button" onClick={onClose} className={btn("plain")}>Đóng</button>}>
      <div className="space-y-3">
        <EntryPhoto entry={entry} className="h-52 w-full" />
        <div className="flex flex-wrap gap-2"><TypeChip type={entry.type} /><StatusChip status={entry.status} /></div>
        <h3 className="text-2xl font-extrabold">{entry.title}</h3>
        <p className="text-sm text-cocoa/70">Bé {entry.pet.name} · {ANIMAL_LABELS[entry.pet.animal]} · {dateLabel(entry)}</p>
        <p className="whitespace-pre-wrap leading-relaxed">{entry.body}</p>
      </div>
    </Modal>
  );
}

export default function SitterJournal() {
  const [entries, setEntries] = useState(JOURNAL_SAMPLES);
  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [message, setMessage] = useState("");
  const sessions = MOCK_SITTER_TODAY.filter(item => item.status !== "CANCELLED");
  const active = sessions.filter(item => item.status === "IN_PROGRESS");
  const query = search.trim().toLocaleLowerCase("vi");
  const filtered = entries.filter(entry => (tab === "ALL" || entry.status === tab) && [entry.title, entry.pet.name, entry.body].join(" ").toLocaleLowerCase("vi").includes(query));
  const published = entries.filter(item => item.status === "PUBLISHED").length;
  const drafts = entries.filter(item => item.status === "DRAFT").length;

  function saveEntry(entry) {
    const id = entry.id ?? ("journal-" + Date.now());
    setEntries(prev => [{ ...entry, id }, ...prev.filter(item => item.id !== id)]);
    setEditor(null);
    setTab(entry.status);
    setSearch("");
    setMessage(entry.status === "DRAFT" ? "Đã lưu bản nháp trên giao diện." : "Đã đăng nhật ký trên giao diện.");
  }

  function create(session) {
    setMessage("");
    setEditor({ session });
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[24px] bg-lilac px-5 py-6 sm:px-8 sm:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-12 size-56 rounded-full bg-white/30" />
        <Icon name="paw" className="pointer-events-none absolute right-10 bottom-4 hidden size-14 -rotate-12 text-grape/15 sm:block" />
        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-extrabold text-grape"><Icon name="camera" className="size-4" />Khu bảo mẫu</span>
          <h1 className="mt-3 text-3xl leading-tight font-extrabold sm:text-4xl">Nhật ký chăm sóc</h1>
          <p className="mt-2 text-sm text-cocoa/85 sm:text-base">Ghi lại từng khoảnh khắc chăm sóc và chia sẻ tình hình của bé với khách.</p>
          <button type="button" onClick={() => create(active[0] ?? sessions[0])} disabled={!sessions.length} className={btn("primary") + " mt-4"}><Icon name="plus" className="size-5" />Viết nhật ký</button>
        </div>
      </section>

      <section aria-label="Thống kê nhật ký" className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {[
          { label: "Đã đăng", value: published, icon: "check", tone: "bg-mint" },
          { label: "Bản nháp", value: drafts, icon: "edit", tone: "bg-peach" },
          { label: "Đang chăm sóc", value: active.length, icon: "heart", tone: "bg-lilac" },
        ].map(item => <div key={item.label} className="flex items-center gap-3 rounded-[20px] bg-white p-4 shadow-soft">
          <span className={"grid size-10 shrink-0 place-items-center rounded-2xl " + item.tone}><Icon name={item.icon} className="size-5" /></span>
          <div><p className="text-xs font-bold text-cocoa/75 sm:text-sm">{item.label}</p><p className="font-display text-2xl leading-tight font-extrabold">{item.value}</p></div>
        </div>)}
      </section>

      <p role="status" className={message ? "rounded-2xl bg-mint/60 px-4 py-2 text-sm font-bold" : "sr-only"}>{message}</p>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(240px,0.85fr)]">
        <section className="min-w-0 rounded-[24px] bg-white p-4 shadow-soft sm:p-6">
          <header className="mb-4 flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-lilac"><Icon name="camera" /></span>
            <div><h2 className="text-xl font-extrabold">Nhật ký của bạn</h2><p className="text-sm text-cocoa/75">{filtered.length} nhật ký</p></div>
          </header>
          <div aria-label="Lọc trạng thái" className="mb-3 flex flex-wrap gap-1.5">
            {TABS.map(item => <button key={item.value} type="button" aria-pressed={tab === item.value} onClick={() => setTab(item.value)} className={"cursor-pointer rounded-full px-3 py-1.5 text-sm font-extrabold " + (tab === item.value ? "bg-grape text-white" : "bg-cream text-cocoa hover:bg-lilac/50")}>{item.label}</button>)}
          </div>
          <label className="mb-4 flex items-center gap-2 rounded-2xl border border-cocoa/15 bg-cream/50 px-3">
            <Icon name="search" className="size-5 shrink-0 text-cocoa/65" />
            <input value={search} onChange={event => setSearch(event.target.value)} aria-label="Tìm nhật ký" placeholder="Tìm theo tên bé hoặc nội dung..." className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none" />
          </label>
          <div className="space-y-3">
            {filtered.map(entry => <EntryCard key={entry.id} entry={entry} onOpen={item => { setMessage(""); if (item.status === "DRAFT") setEditor({ entry: item }); else setViewing(item); }} />)}
            {!filtered.length && <p className="rounded-2xl bg-cream p-5 text-center text-sm text-cocoa/75">Chưa có nhật ký phù hợp. Thử đổi bộ lọc hoặc viết nhật ký mới.</p>}
          </div>
        </section>

        <aside className="rounded-[24px] bg-white p-4 shadow-soft sm:p-6">
          <header className="mb-4 flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-mint"><Icon name="calendar" /></span>
            <div><h2 className="text-lg font-extrabold">Ca hôm nay</h2><p className="text-xs text-cocoa/75">Chọn ca để ghi nhật ký</p></div>
          </header>
          <ul className="space-y-3">{sessions.map(session => <SessionCard key={session.id} session={session} onCreate={create} />)}</ul>
          {!sessions.length && <p className="text-sm text-cocoa/75">Hôm nay chưa có ca chăm sóc.</p>}
          <Link href="/sitter/schedule" className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-grape hover:underline">Xem lịch chăm sóc<Icon name="arrow" className="size-4" /></Link>
        </aside>
      </div>
      {editor && <EntryEditor key={editor.entry?.id ?? editor.session?.id ?? "new"} entry={editor.entry} session={editor.session} sessions={sessions} onClose={() => setEditor(null)} onSave={saveEntry} />}
      {viewing && <EntryDetail entry={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
