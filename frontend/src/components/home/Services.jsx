



import ServiceArt from "@/components/art/ServiceArt";

import { button } from "@/components/ui/button";
import { SERVICES } from "@/lib/mock/home";
import SectionTitle from "./SectionTitle";

export default function Services() {
  return (
    <section id="dich-vu" className="mx-auto max-w-6xl px-5 py-20">
      <SectionTitle title="Bé cần gì, PawMew lo nấy">Từ vài tiếng bận việc tới cả tuần về quê.</SectionTitle>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((service, index) => {
          const featured = index === 0;
          return (
            <li key={service.id} className={`reveal ${featured ? "sm:col-span-2 lg:row-span-2" : ""} ${index === 5 ? "lg:col-span-2" : ""}`}>
              <article className={`${service.color} flex h-full flex-col rounded-[28px] p-6 transition-[translate,box-shadow] duration-300 hover:-translate-y-2 hover:shadow-soft`}>
                <ServiceArt kind={service.id} className={featured ? "mx-auto my-4 w-full max-w-xs lg:my-auto" : "h-24 self-start"} />
                <h3 className={`mt-3 font-extrabold ${featured ? "text-4xl" : "text-2xl"}`}>{service.name}</h3>
                <p className="mt-1">{service.summary}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                  <p className="font-display text-xl font-bold">{service.price}</p>
                  <button type="button" aria-label={`Xem chi tiết ${service.name}`} className={button("white", "sm")}>
                    Xem chi tiết
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

    </section>
  );
}
