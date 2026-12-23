"use client";

import { useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import Photo from "@/components/ui/Photo";
import ImageViewer from "../../_components/ImageViewer";
import { btn } from "../../_components/overview/shared";
import { EmptyMascot, SectionTitle, SURFACE } from "../../_components/ui";

const PHOTO_STATUS = {
  APPROVED: { label: "Đã duyệt", chip: "bg-mint text-[#2f5d27]", icon: "check" },
  PENDING: { label: "Chờ duyệt", chip: "bg-peach text-[#8a4a2b]", icon: "clock" },
  REJECTED: { label: "Cần chụp lại", chip: "bg-[#fde4e1] text-alert", icon: "alert" },
};
const MAX_PHOTOS = 12;

// Ảnh không gian lưu trú: lưới ảnh, xem cỡ lớn, thêm / xóa ảnh, trạng thái duyệt
// TODO (nối backend): tải ảnh lên (facilityPhotoUrls của SitterProfile) và lấy trạng thái duyệt từ máy chủ
export default function FacilityGallery({ photos, onChange }) {
  const [viewer, setViewer] = useState(null);
  const [removing, setRemoving] = useState(null);
  const fileRef = useRef(null);
  const approved = photos.filter((photo) => photo.status === "APPROVED").length;

  const add = (event) => {
    const files = [...(event.target.files ?? [])].filter((file) => file.type.startsWith("image/")).slice(0, MAX_PHOTOS - photos.length);
    event.target.value = "";
    if (!files.length) return;
    const added = files.map((file, index) => {
      const url = URL.createObjectURL(file);
      return { id: `new-${Date.now()}-${index}`, label: "Ảnh mới", thumb: url, full: url, status: "PENDING" };
    });
    onChange([...photos, ...added], `Đã thêm ${added.length} ảnh, đang chờ duyệt.`);
  };

  return (
    <section id="photos" aria-labelledby="photos-title" className={`${SURFACE} scroll-mt-24`}>
      <SectionTitle
        id="photos-title"
        icon="camera"
        tone="bg-peach"
        title="Ảnh không gian lưu trú"
        subtitle={`${approved} ảnh đã duyệt · tối đa ${MAX_PHOTOS} ảnh`}
        action={
          <>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={add} className="sr-only" tabIndex={-1} aria-hidden="true" />
            <button type="button" onClick={() => fileRef.current?.click()} disabled={photos.length >= MAX_PHOTOS} className={btn("soft")}>
              <Icon name="plus" className="size-4" />
              Thêm ảnh
            </button>
          </>
        }
      />
      <p className="-mt-2 mb-4 text-sm text-cocoa/80">Khách gửi bé lưu trú rất quan tâm chỗ ở. Chụp rõ phòng sinh hoạt, khu chơi, khu ăn uống, chỗ ngủ và sân (nếu có).</p>

      {photos.length === 0 ? (
        <EmptyMascot compact title="Chưa có ảnh nào">Thêm ít nhất 3 ảnh để hồ sơ lưu trú được duyệt.</EmptyMascot>
      ) : (
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {photos.map((photo, index) => {
            const status = PHOTO_STATUS[photo.status];
            return (
              <li key={photo.id} className="group relative">
                <button type="button" onClick={() => setViewer(index)} className="block w-full cursor-zoom-in overflow-hidden rounded-[20px]" aria-label={`Xem ảnh ${photo.label} cỡ lớn`}>
                  <Photo src={photo.thumb} alt={photo.label} className="aspect-[4/3] w-full rounded-[20px] transition-transform duration-300 group-hover:scale-105" />
                </button>
                <span className={`pointer-events-none absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${status.chip}`}>
                  <Icon name={status.icon} className="size-3" />
                  {status.label}
                </span>
                <button type="button" onClick={() => setRemoving(photo)} aria-label={`Xóa ảnh ${photo.label}`} className="absolute top-2 right-2 grid size-8 cursor-pointer place-items-center rounded-full bg-white/90 text-alert shadow-soft transition hover:bg-white">
                  <Icon name="trash" className="size-4" />
                </button>
                <p className="mt-1.5 truncate px-1 text-sm font-bold">{photo.label}</p>
                {photo.note && <p className="px-1 text-xs text-alert">{photo.note}</p>}
              </li>
            );
          })}
        </ul>
      )}

      {viewer !== null && (
        <ImageViewer
          images={photos.map((photo) => ({ src: photo.full, alt: photo.label, caption: `${photo.label} · ${PHOTO_STATUS[photo.status].label}` }))}
          index={viewer}
          onIndex={setViewer}
          onClose={() => setViewer(null)}
        />
      )}
      {removing && (
        <Modal
          title="Xóa ảnh này?"
          titleId="remove-photo-title"
          tone="bg-[#fde4e1]"
          onClose={() => setRemoving(null)}
          footer={
            <>
              <button type="button" autoFocus onClick={() => setRemoving(null)} className={btn("outline")}>Giữ lại</button>
              <button
                type="button"
                onClick={() => {
                  onChange(photos.filter((photo) => photo.id !== removing.id), `Đã xóa ảnh "${removing.label}".`);
                  setRemoving(null);
                }}
                className={btn("danger")}
              >
                Xóa ảnh
              </button>
            </>
          }
        >
          <Photo src={removing.thumb} alt={removing.label} className="aspect-[4/3] w-full rounded-2xl" />
          <p className="mt-3 text-sm text-cocoa/85">Ảnh &ldquo;{removing.label}&rdquo; sẽ bị gỡ khỏi hồ sơ lưu trú của bạn.</p>
        </Modal>
      )}
    </section>
  );
}
