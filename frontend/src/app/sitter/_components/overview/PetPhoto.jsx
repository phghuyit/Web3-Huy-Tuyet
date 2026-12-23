"use client";

import { useState } from "react";
import { CatFace, DogFace } from "@/components/art/Mascots";

// Ảnh thật của bé, tải lỗi thì quay về mặt mèo / chó vẽ sẵn
export default function PetPhoto({ animal, photo, name, className }) {
  const [failed, setFailed] = useState(false);
  const alt = name ? `Ảnh bé ${name}` : "Ảnh thú cưng";
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${animal === "cat" ? "bg-peach" : "bg-lilac"} ${className}`}>
      {failed ? (
        animal === "cat" ? <CatFace className="w-[80%]" fur="#ffd3b6" /> : <DogFace className="w-[80%]" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh ngoài, có dự phòng khi lỗi
        <img src={photo} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-cover" />
      )}
    </span>
  );
}
