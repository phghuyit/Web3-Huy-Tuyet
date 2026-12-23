"use client";

import { useState } from "react";
import Icon from "./Icon";

// Ảnh có dự phòng: không tải được thì hiện nền màu nhạt + chữ cái đầu (hoặc icon), không để ảnh vỡ.
// Dùng <img> thường vì ảnh mẫu đến từ Unsplash (chưa khai báo remotePatterns cho next/image).
export default function Photo({ src, alt, className = "", fallbackText, fallbackIcon = "paw", tone = "bg-lilac text-grape", loading = "lazy" }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span role={alt ? "img" : undefined} aria-label={alt || undefined} className={`grid place-items-center overflow-hidden font-extrabold ${tone} ${className}`}>
        {fallbackText ? <span className="text-[0.9em]">{fallbackText}</span> : <Icon name={fallbackIcon} className="size-1/2" />}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- ảnh ngoài, có dự phòng khi lỗi
  return <img src={src} alt={alt} loading={loading} decoding="async" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

// Chữ cái đầu của tên: "Thu Trang" -> "TT"
export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
