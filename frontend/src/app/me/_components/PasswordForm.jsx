"use client";

import { useState } from "react";
import { DogFace } from "@/components/art/Mascots";
import { PasswordField } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { SubmitButton } from "@/components/ui/Form";

// Giao diện mẫu: chưa có máy chủ nên không kiểm tra mật khẩu hiện tại với dữ liệu thật
export default function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);

  const errors = {
    current: current ? "" : "Nhập mật khẩu hiện tại.",
    next: next.length < 8 ? "Mật khẩu mới cần ít nhất 8 ký tự." : next === current ? "Mật khẩu mới phải khác mật khẩu hiện tại." : "",
    again: again !== next ? "Mật khẩu nhập lại chưa khớp." : "",
  };

  const submit = () => {
    setTried(true);
    setDone(false);
    if (errors.current || errors.next || errors.again) return;
    setCurrent("");
    setNext("");
    setAgain("");
    setTried(false);
    setDone(true);
  };

  // Danh sách kiểm tra tự đánh dấu theo những gì bạn đang gõ
  const checks = [
    { ok: next.length >= 8, text: "Ít nhất 8 ký tự" },
    { ok: /[A-Za-zÀ-ỹ]/.test(next) && /\d/.test(next), text: "Có cả chữ và số" },
    { ok: next.length > 0 && next !== current, text: "Khác mật khẩu hiện tại" },
    { ok: next.length > 0 && next === again, text: "Nhập lại khớp với mật khẩu mới" },
  ];

  const edit = (set) => (e) => {
    set(e.target.value);
    setDone(false);
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-extrabold">Đổi mật khẩu</h3>
        <p className="text-sm text-cocoa/70">Dùng mật khẩu mới khác mật khẩu cũ, ít nhất 8 ký tự.</p>
      </div>
      <PasswordField label="Mật khẩu hiện tại" name="currentPassword" autoComplete="current-password" value={current} onChange={edit(setCurrent)} error={tried ? errors.current : ""} />
      <PasswordField label="Mật khẩu mới" name="newPassword" autoComplete="new-password" hint="Ít nhất 8 ký tự." value={next} onChange={edit(setNext)} error={tried ? errors.next : ""} />
      <PasswordField label="Nhập lại mật khẩu mới" name="confirmPassword" autoComplete="new-password" value={again} onChange={edit(setAgain)} error={tried ? errors.again : ""} />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton className="w-full sm:w-auto" onClick={submit}>Đổi mật khẩu</SubmitButton>
        {done && <p role="status" className="font-bold text-cocoa">Đã đổi mật khẩu.</p>}
      </div>
    </div>

    <aside className="rounded-3xl border-2 border-cocoa/15 bg-lilac/40 p-6">
      <div className="flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-cocoa bg-white"><DogFace className="w-12" /></span>
        <div>
          <h3 className="text-lg font-extrabold">Mật khẩu an toàn</h3>
          <p className="text-sm text-cocoa/70">Tài khoản của bạn giữ thông tin của bé và các đơn đã đặt.</p>
        </div>
      </div>
      <ul className="mt-5 space-y-2.5" aria-label="Yêu cầu mật khẩu mới">
        {checks.map((c) => (
          <li key={c.text} className={`flex items-center gap-3 font-bold ${c.ok ? "" : "text-cocoa/60"}`}>
            <span className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${c.ok ? "border-cocoa bg-mint" : "border-cocoa/30 bg-white"}`}>
              {c.ok && <Icon name="check" className="size-3.5" />}
            </span>
            {c.text}
          </li>
        ))}
      </ul>
      <p className="mt-5 rounded-2xl bg-white/70 p-4 text-sm">Đừng dùng chung mật khẩu này với nơi khác, và PawMew sẽ không bao giờ hỏi mật khẩu của bạn qua tin nhắn hay điện thoại.</p>
    </aside>
    </div>
  );
}
