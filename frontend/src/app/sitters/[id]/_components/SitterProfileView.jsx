"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { EmptyState, PawLoader } from "@/components/ui/States";
import { button } from "@/components/ui/button";
import * as scheduleApi from "@/lib/api/scheduleApi";
import * as sitterApi from "@/lib/api/sitterApi";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS, SERVICE_UNITS } from "@/lib/mock/sitters";
import SitterAvatar from "../../_components/SitterAvatar";
import BookingButton from "./BookingButton";

const fmtDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

export default function SitterProfileView({ id }) {
  const [sitter, setSitter] = useState(null);
  const [schedules, setSchedules] = useState([]); // null: không tải được lịch
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      sitterApi.getSitterProfileById(id),
      sitterApi.getSitterServicesById(id),
      sitterApi.getPublicUserById(id).catch(() => null),
      scheduleApi.getSitterSchedules(id).catch(() => null),
    ])
      .then(([profile, services, userInfo, scheduleList]) => {
        if (!active) return;
        setSitter(sitterApi.normalizeSitter(profile, userInfo, services));
        setSchedules(scheduleList);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Không tìm thấy hồ sơ bảo mẫu.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PawLoader label="Đang tải hồ sơ bảo mẫu..." />;
  if (error || !sitter) {
    return (
      <EmptyState
        title="Không tìm thấy bảo mẫu"
        action={<Link href="/sitters" className={button("pink")}>Về danh sách bảo mẫu</Link>}
      >
        {error || "Hồ sơ này không tồn tại hoặc chưa được xác minh."}
      </EmptyState>
    );
  }

  const bookingData = {
    id: sitter.id,
    name: sitter.name,
    services: sitter.services,
    schedules,
  };
  const types = Object.keys(SERVICE_LABELS).filter((type) => sitter.services.some((s) => s.type === type));
  const hasHomeService = types.some((type) => type === "BOARDING" || type === "GROOMING");
  const openSchedules = (schedules ?? []).filter((s) => s.isAvailable !== false);

  return (
    <>
      <Link href="/sitters" className="text-sm font-bold underline underline-offset-4">← Tất cả bảo mẫu</Link>

      <section className={`${sitter.color} mt-4 flex flex-wrap items-center gap-5 rounded-[28px] border-2 border-cocoa p-6 sm:p-8`}>
        <SitterAvatar sitter={sitter} className="size-28 bg-white" />
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl font-extrabold">{sitter.name}</h1>
          <p className="mt-1 flex items-center gap-1.5"><Icon name="pin" className="size-4" />{sitter.ward}, {sitter.province}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-bold">
            <span className="flex items-center gap-1"><Icon name="star" filled className="size-5 text-[#ffb400]" />{sitter.rating} ({sitter.ratingCount} đánh giá)</span>
            <span>{sitter.experienceYears} năm kinh nghiệm</span>
            <span className="rounded-full border-2 border-cocoa bg-white px-2.5 py-0.5 text-sm">
              {sitter.kycStatus === "VERIFIED" ? "Đã xác minh" : "Đang cập nhật KYC"}
            </span>
          </p>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-extrabold">Giới thiệu</h2>
        <p className="mt-2 text-lg text-cocoa/85">{sitter.bio || "Bảo mẫu chưa cập nhật giới thiệu."}</p>
        {sitter.certifications && <p className="mt-2 flex gap-2 font-bold"><Icon name="check" className="mt-1 size-4 shrink-0" />{sitter.certifications}</p>}
      </section>

      {hasHomeService && sitter.photos.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-extrabold">Không gian lưu trú</h2>
          <p className="text-cocoa/75">Nơi bé sẽ ở khi lưu trú hoặc làm đẹp tại nhà bảo mẫu.</p>
          <ul className="mt-4 grid grid-cols-3 gap-3">
            {sitter.photos.map((src, index) => (
              <li key={`${src}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-3xl border-2 border-cocoa bg-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Không gian lưu trú của ${sitter.name} (${index + 1})`} className="size-full object-cover" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-2xl font-extrabold">Dịch vụ của {sitter.name}</h2>
        {types.length === 0 ? (
          <p className="mt-3 rounded-[24px] border-2 border-dashed border-cocoa/25 p-6 text-cocoa/75">
            Bảo mẫu chưa đăng ký gói dịch vụ nào.
          </p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {types.map((type) => {
              const offers = sitter.services.filter((s) => s.type === type);
              const from = Math.min(...offers.map((s) => s.price));
              return (
                <li key={type} className="flex flex-col rounded-[24px] border-2 border-cocoa/15 bg-white p-5">
                  <h3 className="text-xl font-bold">{SERVICE_LABELS[type]}</h3>
                  <p className="mt-1 text-sm text-cocoa/75">
                    Nhận: {offers.map((s) => s.animalName).filter(Boolean).join(", ")}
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
        )}
        <p className="mt-3 text-sm text-cocoa/70">Giá chính xác được tính ở bước đặt lịch, sau khi bạn chọn dịch vụ, loài và ngày.</p>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-extrabold">Lịch mở nhận đơn sắp tới</h2>
        {openSchedules.length === 0 ? (
          <p className="mt-3 rounded-[24px] border-2 border-dashed border-cocoa/25 p-5 text-sm text-cocoa/75">
            {schedules ? "Bảo mẫu chưa mở lịch nhận đơn nào sắp tới." : "Không tải được lịch của bảo mẫu. Hãy tải lại trang."}
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {openSchedules.slice(0, 9).map((s) => {
              const bLeft = Math.max(0, (s.boardingCapacity ?? 0) - (s.boardingBooked ?? 0));
              const vLeft = Math.max(0, (s.visitCapacity ?? 0) - (s.visitBooked ?? 0));
              return (
                <li key={s.id} className="rounded-2xl border-2 border-cocoa/15 bg-white px-4 py-3 text-sm">
                  <p className="font-extrabold">{fmtDate(s.workDate)}</p>
                  <p className="mt-1 text-cocoa/75">Lưu trú: còn {bLeft} chỗ</p>
                  <p className="text-cocoa/75">Trong ngày: còn {vLeft} lượt</p>
                </li>
              );
            })}
          </ul>
        )}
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
    </>
  );
}
