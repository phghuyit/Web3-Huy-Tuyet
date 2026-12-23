"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Paw } from "@/components/art/Doodles";
import { Cat, Dog } from "@/components/art/Mascots";
import Icon from "@/components/ui/Icon";

const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

// Công tắc nhận đơn mới (hiện chỉ đổi trên giao diện). TODO (nối backend): lưu trạng thái nhận đơn của bảo mẫu
function AcceptingSwitch() {
  const [on, setOn] = useState(true);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      className="inline-flex cursor-pointer items-center gap-3 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-sm font-extrabold shadow-soft"
    >
      <span className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${on ? "bg-[#5f9e52]" : "bg-[#d9d2cc]"}`}>
        <span className={`size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
      </span>
      {on ? "Đang nhận đơn mới" : "Tạm ngưng nhận đơn"}
    </button>
  );
}

// Banner đầu trang: lời chào, ngày, tóm tắt việc hôm nay, công tắc nhận đơn, mascot
export default function WelcomeBanner({ name, ongoing, pending }) {
  const [now] = useState(() => new Date());

  return (
    <section className="relative overflow-hidden rounded-[24px] bg-lilac px-6 py-7 sm:px-8 sm:py-8">
      {/* Trang trí nền */}
      <div aria-hidden className="absolute -top-24 -right-20 size-80 rounded-full bg-white/35" />
      <div aria-hidden className="absolute -bottom-28 left-1/3 size-64 rounded-full bg-pink/25" />
      <Paw className="absolute top-6 right-[42%] hidden size-7 rotate-12 text-grape/15 md:block" />
      <Paw className="absolute bottom-8 left-[52%] hidden size-5 -rotate-12 text-grape/15 md:block" />

      <div className="relative z-10 max-w-xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-sm font-bold text-grape">
          <Icon name="calendar" className="size-4" />
          {WEEKDAYS[now.getDay()]}, {now.toLocaleDateString("vi-VN")}
        </p>
        <h1 className="mt-4 text-3xl leading-tight font-extrabold text-balance sm:text-4xl">
          Xin chào, <span className="text-grape">{name}</span>!
        </h1>
        <p className="mt-2 text-lg">Cùng chăm sóc những bé thú cưng thật tốt nhé!</p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <AcceptingSwitch />
          <Link href="#today" className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-2 text-sm font-extrabold transition-colors hover:bg-white">
            <Icon name="heart" className="size-4 text-grape" />
            {ongoing} ca còn lại hôm nay
          </Link>
          {pending > 0 && (
            <Link href="#requests" className="inline-flex items-center gap-1.5 rounded-full bg-grape px-3.5 py-2 text-sm font-extrabold text-white transition-opacity hover:opacity-90">
              <Icon name="inbox" className="size-4" />
              {pending} đơn chờ phản hồi
            </Link>
          )}
        </div>
      </div>

      {/* Mascot: chỉ trang trí, ẩn ở màn hẹp */}
      <div aria-hidden className="pointer-events-none absolute right-4 bottom-0 hidden w-64 md:block xl:right-10 xl:w-72">
        <div className="absolute inset-x-3 bottom-2 h-8 rounded-[50%] bg-white/60" />
        <Dog className="relative bottom-3 w-[55%]" />
        <Cat className="absolute right-0 bottom-5 w-[46%]" fur="#ffb47a" />
        <Heart className="bob-slow absolute -top-4 right-8 w-9" />
      </div>
    </section>
  );
}
