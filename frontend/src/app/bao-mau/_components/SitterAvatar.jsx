import Image from "next/image";

// Ảnh chân dung mẫu (Unsplash) đặt ở public/avatars/<id>.jpg. Thực tế là ảnh bảo mẫu tự tải lên khi đăng ký.
export default function SitterAvatar({ sitter, className = "size-20" }) {
  return (
    <span className={`${className} relative block shrink-0 overflow-hidden rounded-full border-2 border-cocoa bg-white`}>
      <Image src={`/avatars/${sitter.id}.jpg`} alt={`Ảnh của ${sitter.name}`} fill sizes="112px" className="object-cover" />
    </span>
  );
}
