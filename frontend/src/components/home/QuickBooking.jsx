"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Field from "@/components/ui/Field";
import { button } from "@/components/ui/button";
import { ANIMALS } from "@/lib/mock/home";

const today = () => new Date().toLocaleDateString("sv-SE");
const nights = (from, to) => Math.round((new Date(`${to}T00:00:00`) - new Date(`${from}T00:00:00`)) / 86400000);

// Tìm nhanh bảo mẫu theo loài + ngày gửi/đón: chuyển sang trang tìm với bộ lọc đã điền sẵn
export default function QuickBooking() {
  const router = useRouter();
  const [animal, setAnimal] = useState("dog");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [tried, setTried] = useState(false);
  const [minDate, setMinDate] = useState(""); // lấy sau khi tải xong, không gọi new Date() lúc dựng trang trước
  useEffect(() => setMinDate(today()), []);

  const errors = {
    checkIn: checkIn && minDate && checkIn < minDate ? "Ngày gửi không được ở quá khứ." : checkOut && !checkIn ? "Chọn ngày gửi." : "",
    checkOut: checkIn && !checkOut ? "Chọn ngày đón." : checkIn && checkOut && checkOut <= checkIn ? "Ngày đón phải sau ngày gửi." : "",
  };

  const submit = (event) => {
    event.preventDefault();
    setTried(true);
    if (errors.checkIn || errors.checkOut) return;
    const query = new URLSearchParams({ animal });
    if (checkIn && checkOut) {
      query.set("service", "BOARDING");
      query.set("date", checkIn);
      query.set("endDate", checkOut);
    }
    router.push(`/sitters?${query}`);
  };

  const count = checkIn && checkOut && checkOut > checkIn ? nights(checkIn, checkOut) : 0;

  return (
    <form id="dat-lich" onSubmit={submit} noValidate className="rounded-[28px] border-2 border-cocoa bg-white p-5 shadow-soft sm:p-6">
      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_auto]">
        <fieldset>
          <legend className="mb-1.5 pl-1 text-sm font-extrabold">Bé nhà bạn</legend>
          <div className="flex h-12 gap-1 rounded-full bg-cream p-1">
            {ANIMALS.map((item) => (
              <label key={item.id} className="flex flex-1 cursor-pointer items-center justify-center rounded-full px-4 font-extrabold whitespace-nowrap has-checked:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-cocoa">
                <input type="radio" name="petType" value={item.id} checked={animal === item.id} onChange={() => setAnimal(item.id)} className="sr-only" />
                {item.name}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Ngày gửi" type="date" min={minDate || undefined} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} error={tried ? errors.checkIn : ""} />
        <Field
          label="Ngày đón"
          type="date"
          min={checkIn || minDate || undefined}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          error={tried ? errors.checkOut : ""}
          hint={count ? `${count} đêm` : undefined}
        />
        <div className="lg:pt-[1.625rem]">
          <button type="submit" className={`${button("pink")} w-full`}>
            Tìm bảo mẫu
          </button>
        </div>
      </div>
      <p className="mt-3 pl-1 text-sm text-cocoa/70">Chọn ngày để chỉ thấy bảo mẫu nhận lưu trú và không nghỉ vào hai ngày đó. Bỏ trống ngày nếu bạn chỉ muốn xem tất cả bảo mẫu nhận loài này.</p>
    </form>
  );
}
