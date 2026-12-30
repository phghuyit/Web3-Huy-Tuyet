import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import { ANIMALS, formatVnd } from "@/lib/mock/home";
import { getSitter, SERVICE_LABELS, SERVICE_UNITS, SITTERS } from "@/lib/mock/sitters";
import BookingButton from "./_components/BookingButton";
import SitterAvatar from "../_components/SitterAvatar";
import { placeText } from "@/lib/address";

export const generateStaticParams = () => SITTERS.map((sitter) => ({ id: sitter.id }));

export async function generateMetadata({ params }) {
  const sitter = getSitter((await params).id);
  return { title: sitter ? `${sitter.name} | Bảo mẫu PawMew` : "Bảo mẫu | PawMew" };
}

async function SitterProfile({ params }) {
  const sitter = getSitter((await params).id);
  if (!sitter) notFound();

  const bookingData = { id: sitter.id, name: sitter.name, services: sitter.services, offDays: sitter.offDays };
  const types = Object.keys(SERVICE_LABELS).filter((type) => sitter.services.some((s) => s.type === type));
  const hasHomeService = types.some((type) => type === "BOARDING" || type === "GROOMING");

  return (
    <>
        <Link href="/sitters" className="text-sm font-bold underline underline-offset-4">← Tất cả bảo mẫu</Link>

        <section className={`${sitter.color} mt-4 flex flex-wrap items-center gap-5 rounded-[28px] border-2 border-cocoa p-6 sm:p-8`}>
          <SitterAvatar sitter={sitter} className="size-28 bg-white" />
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl font-extrabold">{sitter.name}</h1>
            <p className="mt-1 flex items-center gap-1.5"><Icon name="pin" className="size-4" />{placeText(sitter.ward, sitter.province)}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-bold">
              <span className="flex items-center gap-1"><Icon name="star" filled className="size-5 text-[#ffb400]" />{sitter.rating} ({sitter.ratingCount} đánh giá)</span>
              <span>{sitter.experienceYears} năm kinh nghiệm</span>
              <span className="rounded-full border-2 border-cocoa bg-white px-2.5 py-0.5 text-sm">Đã xác minh</span>
            </p>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-extrabold">Giới thiệu</h2>
          <p className="mt-2 text-lg text-cocoa/85">{sitter.bio}</p>
          {sitter.certifications && <p className="mt-2 flex gap-2 font-bold"><Icon name="check" className="mt-1 size-4 shrink-0" />{sitter.certifications}</p>}
        </section>

        {hasHomeService && (
          <section className="mt-8">
            <h2 className="text-2xl font-extrabold">Không gian lưu trú</h2>
            <p className="text-cocoa/75">Nơi bé sẽ ở khi lưu trú hoặc làm đẹp tại nhà bảo mẫu.</p>
            <ul className="mt-4 grid grid-cols-3 gap-3">
              {sitter.photos.map((src, index) => (
                <li key={src} className="relative aspect-[4/3] overflow-hidden rounded-3xl border-2 border-cocoa bg-cream">
                  <Image src={src} alt={`Không gian lưu trú của ${sitter.name} (${index + 1})`} fill sizes="(max-width: 896px) 33vw, 288px" className="object-cover" />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-8">
          <h2 className="text-2xl font-extrabold">Dịch vụ của {sitter.name}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {types.map((type) => {
              const offers = sitter.services.filter((s) => s.type === type);
              const from = Math.min(...offers.map((s) => s.price));
              return (
                <li key={type} className="flex flex-col rounded-[24px] border-2 border-cocoa/15 bg-white p-5">
                  <h3 className="text-xl font-bold">{SERVICE_LABELS[type]}</h3>
                  <p className="mt-1 text-sm text-cocoa/75">
                    Nhận: {offers.map((s) => ANIMALS.find((a) => a.id === s.animal).name).join(", ")}
                  </p>
                  <p className="mt-3 font-display text-xl font-extrabold">
                    Từ {formatVnd(from)}/{SERVICE_UNITS[type]}
                  </p>
                  <BookingButton sitter={bookingData} type={type} className={`${button("pink", "sm")} mt-4 self-start`}>
                    Đặt lịch
                  </BookingButton>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-cocoa/70">Giá chính xác được tính ở bước đặt lịch, sau khi bạn chọn dịch vụ, loài và ngày.</p>
        </section>

        <section className="mt-8 rounded-[28px] border-2 border-cocoa bg-mint p-6">
          <h2 className="text-2xl font-extrabold">Vì sao nên đặt qua PawMew?</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {["Thanh toán an toàn qua VNPay", "Hủy đơn được hoàn tiền theo chính sách", "Nhận nhật ký và ảnh chăm sóc trong đơn", "Đánh giá chỉ từ khách đã hoàn tất đơn"].map((item) => (
              <li key={item} className="flex gap-2 font-bold">
                <Icon name="check" className="mt-1 size-4 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm">Giao dịch ngoài PawMew sẽ không được bảo vệ thanh toán, hoàn tiền hay hỗ trợ khi có sự cố.</p>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-extrabold">Đánh giá từ khách</h2>
          <ul className="mt-3 space-y-3">
            {sitter.reviews.map((review) => (
              <li key={review.owner} className="rounded-[24px] border-2 border-cocoa/15 bg-white p-5">
                <p className="flex items-center gap-1" aria-label={`${review.stars} trên 5 sao`}>
                  {Array.from({ length: review.stars }, (_, i) => <Icon key={i} name="star" filled className="size-4 text-[#ffb400]" />)}
                </p>
                <p className="mt-1">{review.text}</p>
                <p className="mt-1 text-sm font-bold text-cocoa/70">{review.owner}</p>
              </li>
            ))}
          </ul>
        </section>
    </>
  );
}

export default function SitterProfilePage({ params }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl px-5 py-10">
        <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
          <SitterProfile params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
