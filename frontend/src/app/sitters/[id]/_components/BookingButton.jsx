"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { button } from "@/components/ui/button";
import { useSession } from "@/lib/session";
import BookingModal from "./BookingModal";

const FLAG = "dat-lich";

// Mỗi dịch vụ một nút (type = serviceType). Chưa đăng nhập -> sang đăng nhập rồi quay lại và mở form với dịch vụ đó; đã đăng nhập -> mở form
export default function BookingButton({ sitter, type, className = button("pink"), children = "Đặt lịch" }) {
  const { user, ready } = useSession();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ready || !user) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get(FLAG) === type) {
      window.history.replaceState(null, "", window.location.pathname);
      setOpen(true);
    }
  }, [ready, user]);

  if (ready && !user) {
    return (
      <Link href={`/login?next=${encodeURIComponent(`/sitters/${sitter.id}?${FLAG}=${type}`)}`} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && <BookingModal sitter={sitter} initialType={type} onClose={() => setOpen(false)} />}
    </>
  );
}
