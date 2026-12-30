"use client";

import { useEffect, useState } from "react";
import { PawLoader } from "@/components/ui/States";
import { saveSitterSettings, useSitterProfile, useSitterSettings } from "@/lib/api/sitterApi";
import { useSession } from "@/lib/session";
import { btn } from "../../_components/overview/shared";
import { DataState, Notice, PageHeader } from "../../_components/ui";
import { BookingSection, DisplaySection, NotificationSection } from "./PreferenceSections";
import { AccountSection, SecuritySection } from "./SecuritySection";

// Trang Cài đặt của bảo mẫu
export default function SitterSettings() {
  const { user } = useSession();
  const { status, data, reload } = useSitterSettings();
  if (!user) return <PawLoader label="Đang tải cài đặt…" />;
  return (
    <DataState status={status} reload={reload} label="Đang tải cài đặt…">
      <SettingsBoard data={data} />
    </DataState>
  );
}

function validate(settings) {
  const errors = {};
  if (!settings.booking.serviceAreas.length) errors.serviceAreas = "Chọn ít nhất 1 khu vực.";
  if (!settings.booking.animals.length) errors.animals = "Chọn ít nhất 1 loài.";
  return errors;
}

function SettingsBoard({ data }) {
  const { data: sitter } = useSitterProfile(); // khu vực nhận chăm sóc nằm trong tỉnh/thành của bảo mẫu
  // saved: bản đã lưu; draft: bản đang sửa. Chỉ lưu khi bấm "Lưu thay đổi".
  const [saved, setSaved] = useState(data.settings);
  const [draft, setDraft] = useState(data.settings);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ message: "" });
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);

  // Nhắc khi rời trang mà chưa lưu
  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (key) => (value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setNotice({ message: "" });
  };

  const save = async () => {
    const next = validate(draft);
    setErrors(next);
    if (Object.keys(next).length) {
      setNotice({ message: "Còn mục chưa hợp lệ, xem lại phần Tùy chọn nhận đơn nhé.", tone: "error" });
      return;
    }
    setSaving(true);
    try {
      const result = await saveSitterSettings(draft);
      setSaved(result);
      setDraft(result);
      setNotice({ message: "Đã lưu cài đặt." });
    } catch {
      setNotice({ message: "Chưa lưu được cài đặt. Kiểm tra kết nối rồi thử lại nhé.", tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 pb-4">
      <PageHeader icon="settings" title="Cài đặt" description="Quản lý thông báo, quyền riêng tư và tùy chọn nhận đơn." />
      <NotificationSection value={draft.notifications} onChange={change("notifications")} />
      <BookingSection value={draft.booking} onChange={change("booking")} errors={errors} province={sitter?.profile.province} />
      <DisplaySection value={draft.account} onChange={change("account")} />

      {/* Thanh lưu dính đáy khi có thay đổi hoặc vừa lưu xong */}
      {(dirty || notice.message) && (
        <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white p-3 pl-5 shadow-[0_8px_30px_rgb(73_54_47/0.18)]">
          {dirty ? <p className="text-sm font-bold">Bạn có thay đổi chưa lưu</p> : <Notice {...notice} />}
          {dirty && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(saved);
                  setErrors({});
                  setNotice({ message: "" });
                }}
                disabled={saving}
                className={btn("outline")}
              >
                Hủy thay đổi
              </button>
              <button type="button" onClick={save} disabled={saving} className={btn("primary")}>{saving ? "Đang lưu…" : "Lưu thay đổi"}</button>
            </div>
          )}
          {dirty && notice.tone === "error" && <div className="basis-full"><Notice {...notice} /></div>}
        </div>
      )}

      <SecuritySection sessions={data.sessions} />
      <AccountSection />
    </div>
  );
}
