import Link from "next/link";
import ServiceArt from "@/components/art/ServiceArt";
import SectionTitle from "@/components/home/SectionTitle";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import { ANIMALS, formatVnd, PRICING, SERVICES } from "@/lib/mock/home";

export const metadata = { title: "Tất cả dịch vụ | PawMew" };

export default function ServicesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 py-12">
        <SectionTitle as="h1" title="Tất cả dịch vụ">
          PawMew có 4 dịch vụ. Bạn có thể chọn nhiều dịch vụ trong cùng một đơn, mỗi dịch vụ có ngày giờ và địa chỉ riêng.
        </SectionTitle>

        <ul className="mt-12 space-y-8">
          {SERVICES.map((service) => {
            const price = PRICING.find((entry) => entry.id === service.id);
            return (
              <li key={service.id} id={service.slug} className="reveal scroll-mt-28">
                <article className={`${service.color} grid gap-6 rounded-[28px] p-6 sm:p-8 md:grid-cols-[auto_1fr_auto] md:items-center`}>
                  <ServiceArt kind={service.art} className="h-28 w-28 self-start md:h-36 md:w-36" />

                  <div>
                    <h2 className="text-3xl font-extrabold">{service.name}</h2>
                    <p className="mt-1 text-lg">{service.summary}</p>
                    <ul className="mt-4 space-y-1.5">
                      {service.details.map((item) => (
                        <li key={item} className="flex gap-2">
                          <Icon name="check" className="mt-1 size-4 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
                      <li className="flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1">
                        <Icon name="pin" className="size-4" />
                        {price.where}
                      </li>
                      {price.duration && (
                        <li className="flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1">
                          <Icon name="clock" className="size-4" />
                          Khoảng {price.duration} phút/ca
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="rounded-[24px] bg-white/70 p-4 md:w-64">
                    <p className="text-sm font-extrabold">Giá tham khảo /{price.unit}</p>
                    <ul className="mt-2 space-y-1">
                      {ANIMALS.map((animal) => {
                        const range = price.range[animal.id];
                        return (
                          <li key={animal.id} className="flex justify-between gap-3 text-sm">
                            <span className="font-bold">{animal.name}</span>
                            {range ? <span>{formatVnd(range[0])} – {formatVnd(range[1])}</span> : <span className="text-cocoa/60">Không nhận</span>}
                          </li>
                        );
                      })}
                    </ul>
                    <Link href={`/sitters?service=${service.id}`} className={`${button("pink", "sm")} mt-4 w-full`}>
                      Tìm bảo mẫu
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 text-center text-cocoa/75">
          Giá do từng bảo mẫu quyết định. Xem giá cụ thể khi{" "}
          <Link href="/sitters" className="font-extrabold underline underline-offset-4">
            tìm bảo mẫu
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
