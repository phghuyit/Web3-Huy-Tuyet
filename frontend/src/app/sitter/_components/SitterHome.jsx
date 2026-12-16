"use client";

import Link from "next/link";
import { useEffect } from "react";
import { button } from "@/components/ui/button";
import { useSession } from "@/lib/session";

// Các mục của khu bảo mẫu, bám theo mục 5.3 của báo cáo. Chưa có trang con.
const SECTIONS = [
  { title: "Đơn nhận được", text: "Xem hạng mục dịch vụ và địa chỉ, bấm Chấp nhận hoặc Từ chối.", color: "bg-peach" },
  { title: "Lịch rảnh", text: "Mở lịch theo ngày, đặt sức chứa lưu trú và số ca theo lượt.", color: "bg-mint" },
  { title: "Bảng giá của tôi", text: "Đặt giá riêng cho từng cặp Dịch vụ + Loài thú cưng.", color: "bg-lilac" },
  { title: "Nhật ký chăm sóc", text: "Check-in, đăng ảnh nhật ký và check-out hoàn tất.", color: "bg-pink" },
  { title: "Thu nhập", text: "Thu nhập ròng và trạng thái nhận lương.", color: "bg-peach" },
  { title: "Hồ sơ và KYC", text: "Tiểu sử, ảnh không gian lưu trú, tài khoản nhận lương.", color: "bg-mint" },
];

export default function SitterHome() {
  const { user, ready, isSitter, mode, setMode } = useSession();

  // Vào thẳng /sitter cũng được tính là đang ở chế độ Bảo mẫu
  useEffect(() => {
    if (ready && isSitter && mode !== "sitter") setMode("sitter");
  }, [ready, isSitter, mode, setMode]);

  if (!ready) return null;

  if (!isSitter) {
    return (
      <section className="mx-auto max-w-xl rounded-[28px] border-2 border-cocoa bg-lilac p-8 text-center">
        <h1 className="text-3xl font-extrabold">Khu vực dành cho bảo mẫu</h1>
        <p className="mt-2">{user ? "Hồ sơ bảo mẫu của bạn chưa được duyệt." : "Hãy đăng nhập để tiếp tục."}</p>
        <Link href={user ? "/" : "/login"} className={`${button("pink")} mt-5`}>
          {user ? "Về trang chủ" : "Đăng nhập"}
        </Link>
      </section>
    );
  }

  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border-2 border-cocoa bg-mint p-6 sm:p-8">
        <div>
          <h1 className="text-4xl font-extrabold">Khu bảo mẫu</h1>
          <p className="mt-1">Chào {user.name}! Bạn đang ở chế độ Bảo mẫu.</p>
        </div>
        <Link href="/" onClick={() => setMode("customer")} className={button("white", "sm")}>
          Chuyển sang chế độ Khách
        </Link>
      </section>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((item) => (
          <li key={item.title}>
            <article className={`${item.color} h-full rounded-[28px] p-6`}>
              <h2 className="text-xl font-bold">{item.title}</h2>
              <p className="mt-1 text-cocoa/80">{item.text}</p>
              <p className="mt-3 text-sm font-bold text-cocoa/60">Sắp có</p>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
