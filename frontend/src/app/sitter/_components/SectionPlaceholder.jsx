import Icon from "@/components/ui/Icon";
import { getSitterSection } from "@/lib/sitterNav";

// Trang tạm cho từng mục của khu bảo mẫu, thay dần bằng trang thật
export default function SectionPlaceholder({ slug }) {
  const item = getSitterSection(slug);

  return (
    <section className={`${item.color} rounded-[28px] border-2 border-cocoa p-6 sm:p-8`}>
      <h1 className="flex items-center gap-3 text-4xl font-extrabold">
        <Icon name={item.icon} className="size-8" />
        {item.label}
      </h1>
      <p className="mt-2">{item.text}</p>
      <p className="mt-4 font-bold text-cocoa/60">Sắp có</p>
    </section>
  );
}
