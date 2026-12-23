"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { OPEN_FORM_FLAG, useSitterForm } from "@/components/sitter/SitterFormProvider";
import { useSession } from "@/lib/session";

const ITEM = "flex w-full cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-left font-bold hover:bg-lilac";

// Menu xổ xuống ở tên người dùng: chuyển chế độ Khách / Bảo mẫu (khi đã được duyệt), hồ sơ, đăng xuất
function UserMenu() {
  const router = useRouter();
  const { user, isSitter, mode, setMode, logout } = useSession();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event) => !box.current?.contains(event.target) && setOpen(false);
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (next, href) => {
    setMode(next);
    setOpen(false);
    router.push(href);
  };

  return (
    <div ref={box} className="relative hidden sm:block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-2 font-extrabold hover:bg-lilac xl:px-3"
      >
        <Icon name="user" />
        {user.name}
        {isSitter && (
          <span className="rounded-full border-2 border-cocoa bg-mint px-2 text-xs">{mode === "sitter" ? "Bảo mẫu" : "Khách"}</span>
        )}
        <Icon name="chevron" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div role="menu" className="modal-pop absolute right-0 top-14 z-40 w-64 rounded-[24px] border-2 border-cocoa bg-cream p-2 shadow-soft">
          {isSitter && (
            <>
              <p className="px-4 pt-1 pb-1 text-xs font-extrabold tracking-wide text-cocoa/60 uppercase">Chuyển chế độ</p>
              {/* Mục đang chọn có viền để không dính vào mục đang rê chuột (cả hai cùng nền tím) */}
              <div className="space-y-1">
                {[["customer", "Chế độ Khách", "/"], ["sitter", "Chế độ Bảo mẫu", "/sitter"]].map(([key, label, href]) => (
                  <button
                    key={key}
                    type="button"
                    role="menuitemradio"
                    aria-checked={mode === key}
                    onClick={() => choose(key, href)}
                    className={`${ITEM} border-2 ${mode === key ? "border-cocoa/40 bg-lilac" : "border-transparent"}`}
                  >
                    <span className="grid size-5 place-items-center">{mode === key && <Icon name="check" className="size-4" />}</span>
                    {label}
                  </button>
                ))}
              </div>
              <hr className="my-2 border-cocoa/15" />
            </>
          )}
          <Link href="/orders" role="menuitem" onClick={() => setOpen(false)} className={ITEM}>
            <Icon name="calendar" className="size-5" />
            Đơn của tôi
          </Link>
          <Link href="/me" role="menuitem" onClick={() => setOpen(false)} className={ITEM}>
            <Icon name="user" className="size-5" />
            Hồ sơ của tôi
          </Link>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); logout(); }} className={ITEM}>
            <Icon name="logout" className="size-5" />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}

// Phần tài khoản ở header: chưa đăng nhập -> "Đăng nhập"; đã đăng nhập -> menu tên người dùng
export default function AccountMenu() {
  const { user, ready } = useSession();
  if (ready && user) return <UserMenu />;

  return (
    <Link href="/login" className="hidden items-center gap-1.5 rounded-full px-2 py-2 font-extrabold hover:bg-lilac sm:flex xl:px-3">
      <Icon name="user" />
      Đăng nhập
    </Link>
  );
}

// Nút "Trở thành bảo mẫu": chưa đăng nhập -> trang đăng nhập (xong quay về trang chủ và mở form);
// đã đăng nhập -> mở form; đã được duyệt -> vào khu bảo mẫu
export function BecomeSitterLink({ className, children }) {
  const { user, ready, isSitter, setMode } = useSession();
  const { openSitterForm } = useSitterForm();

  if (ready && user && isSitter) {
    return (
      <Link href="/sitter" onClick={() => setMode("sitter")} className={className}>
        Vào khu bảo mẫu
      </Link>
    );
  }
  if (ready && user) {
    return (
      <button type="button" onClick={openSitterForm} className={className}>
        {children}
      </button>
    );
  }
  return (
    <Link href={`/login?next=${encodeURIComponent(`/?${OPEN_FORM_FLAG}=1`)}`} className={className}>
      {children}
    </Link>
  );
}
