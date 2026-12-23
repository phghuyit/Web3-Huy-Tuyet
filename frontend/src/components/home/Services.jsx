import Link from "next/link";
import ServiceArt from "@/components/art/ServiceArt";
import { button } from "@/components/ui/button";
import { formatVnd, SERVICES, startingPrice } from "@/lib/mock/home";
import SectionTitle from "./SectionTitle";

export default function Services() {
  return (
    <section id="dich-vu" className="mx-auto max-w-6xl px-5 py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle title="Bé cần gì, PawMew lo nấy">Từ vài tiếng bận việc tới cả tuần về quê.</SectionTitle>
        <Link href="/services" className={button("white")}>
          Tất cả dịch vụ →
        </Link>
      </div>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((service) => {
          const { amount, unit } = startingPrice(service.id);
          return (
            <li key={service.id} className="reveal">
              <article className={`${service.color} flex h-full flex-col rounded-[28px] p-6 transition-[translate,box-shadow] duration-300 hover:-translate-y-2 hover:shadow-soft`}>
                <ServiceArt kind={service.art} className="h-24 self-start" />
                <h3 className="mt-3 text-2xl font-extrabold">{service.name}</h3>
                <p className="mt-1">{service.summary}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                  <p className="font-display text-xl font-bold">
                    Từ {formatVnd(amount)}/{unit}
                  </p>
                  <Link href={`/services#${service.slug}`} aria-label={`Xem chi tiết ${service.name}`} className={button("white", "sm")}>
                    Xem chi tiết
                  </Link>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
