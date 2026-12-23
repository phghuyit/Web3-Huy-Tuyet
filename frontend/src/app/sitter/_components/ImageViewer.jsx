"use client";

import { useEffect } from "react";
import Icon from "@/components/ui/Icon";
import Photo from "@/components/ui/Photo";

// Xem ảnh cỡ lớn: nền tối, nút trước / sau, phím ← → và Esc. images: [{ src, alt, caption }]
export default function ImageViewer({ images, index, onIndex, onClose }) {
  const image = images[index];
  const many = images.length > 1;
  const go = (step) => onIndex((index + step + images.length) % images.length);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (many && event.key === "ArrowRight") onIndex((index + 1) % images.length);
      if (many && event.key === "ArrowLeft") onIndex((index - 1 + images.length) % images.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, images.length, many, onClose, onIndex]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt}
      className="modal-backdrop fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#1d1512]/85 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <button type="button" autoFocus onClick={onClose} aria-label="Đóng" className="absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full bg-white text-cocoa shadow-soft">
        <Icon name="close" className="size-5" />
      </button>
      <figure className="modal-pop flex max-h-full w-full max-w-4xl flex-col items-center">
        <Photo src={image.src} alt={image.alt} loading="eager" className="max-h-[78dvh] w-auto max-w-full rounded-[20px]" />
        {(image.caption || many) && (
          <figcaption className="mt-3 text-center text-sm font-bold text-white">
            {image.caption}
            {many && <span className="ml-2 text-white/70">{index + 1}/{images.length}</span>}
          </figcaption>
        )}
      </figure>
      {many && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Ảnh trước" className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-cocoa">
            <Icon name="back" className="size-5" />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Ảnh sau" className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-cocoa">
            <Icon name="arrow" className="size-5" />
          </button>
        </>
      )}
    </div>
  );
}
