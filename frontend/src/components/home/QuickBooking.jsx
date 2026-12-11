import { button } from "@/components/ui/button";
export default function QuickBooking() {
 const field = "h-12 w-full rounded-2xl border-2 border-cocoa/20 bg-cream px-4 font-bold";
  return (
    <div id="dat-lich" className="rounded-[28px] border-2 border-cocoa bg-white p-5 shadow-soft sm:p-6">
      <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_auto]">
        <fieldset>
          <legend className="mb-1.5 pl-1 text-sm font-extrabold">Bé nhà bạn</legend>
          <div className="flex h-12 gap-1 rounded-full bg-cream p-1">
            {[["dog", "Chó"], ["cat", "Mèo"]].map(([value, label]) => (
              <label key={value} className="flex flex-1 cursor-pointer items-center justify-center rounded-full px-6 font-extrabold has-checked:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-cocoa">
                <input type="radio" name="petType" value={value} defaultChecked={value === "dog"} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block">
          <span className="mb-1.5 block pl-1 text-sm font-extrabold">Ngày gửi</span>
          <input type="date" name="checkIn" className={field} />
        </label>
        <label className="block">
          <span className="mb-1.5 block pl-1 text-sm font-extrabold">Ngày đón</span>
          <input type="date" name="checkOut" className={field} />
        </label>
        <button type="button" className={button("pink")}>
          Kiểm tra chỗ trống
        </button>
      </div>

    </div>
  );
}
