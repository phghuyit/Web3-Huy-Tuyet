"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import { FLOW } from "@/lib/mock/home";
import SectionTitle from "./SectionTitle";

export default function Process() {
  const [role, setRole] = useState("customer");
  const flow = FLOW[role];

  return (
    <section id="quy-trinh" className="bg-white">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <SectionTitle title="Đặt lịch an toàn, tiền minh bạch" center>
          Từ lúc đặt lịch tới lúc bảo mẫu nhận tiền, mọi bước đều diễn ra trên PawMew để cả hai bên được bảo vệ.
        </SectionTitle>

        <div role="radiogroup" aria-label="Xem theo vai trò" className="mx-auto mt-8 flex w-fit gap-1 rounded-full bg-cream p-1">
          {Object.entries(FLOW).map(([id, item]) => (
            <label key={id} className="cursor-pointer rounded-full px-6 py-2 font-extrabold has-checked:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-cocoa">
              <input type="radio" name="flow-role" value={id} checked={role === id} onChange={() => setRole(id)} className="sr-only" />
              {item.label}
            </label>
          ))}
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <ol key={role} className="page-enter relative space-y-5">
            {/* đường nối dọc giữa các bước */}
            <span aria-hidden="true" className="absolute top-6 bottom-6 left-6 border-l-4 border-dashed border-cocoa/20" />
            {flow.steps.map((step, index) => (
              <li key={step.title} className="relative flex gap-4">
                <span className={`${step.color} relative z-10 grid size-12 shrink-0 place-items-center rounded-full border-2 border-cocoa font-display text-xl font-extrabold shadow-pop`}>
                  {index + 1}
                </span>
                <div className="flex-1 rounded-[24px] border-2 border-cocoa/15 bg-cream p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-xl font-extrabold">{step.title}</h3>
                    <span className={`${step.color} rounded-full border-2 border-cocoa px-3 py-0.5 text-xs font-extrabold`}>{step.status}</span>
                  </div>
                  <p className="mt-1 text-cocoa/80">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div key={`${role}-promises`} className="page-enter lg:sticky lg:top-24">
            <ul className="grid gap-4 sm:grid-cols-2">
              {flow.promises.map((item) => (
                <li key={item.title}>
                  <article className={`${item.color} h-full rounded-[28px] p-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-2 hover:shadow-soft`}>
                    <span className="grid size-11 place-items-center rounded-full border-2 border-cocoa bg-white">
                      <Icon name={item.icon} />
                    </span>
                    <h3 className="mt-3 text-lg font-extrabold">{item.title}</h3>
                    <p className="mt-1 text-sm text-cocoa/80">{item.text}</p>
                  </article>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-[24px] border-2 border-dashed border-cocoa/25 p-4 text-sm">
              <strong>Lưu ý:</strong> đặt lịch và thanh toán ngay trên PawMew để được giữ chỗ, bảo vệ tiền và hỗ trợ khi cần. Giao dịch bên ngoài sẽ không được hỗ trợ.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/sitters" className={button("pink")}>
                Tìm bảo mẫu
              </Link>
              <Link href="/services" className={button("white")}>
                Xem các dịch vụ
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
