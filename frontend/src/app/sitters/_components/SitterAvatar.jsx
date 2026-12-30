import Image from "next/image";

const isSlug = (id) => typeof id === "string" && /^[a-z0-9-]+$/.test(id) && id.length < 30;
const initialsOf = (name = "BM") =>
  name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "BM";

export default function SitterAvatar({ sitter, className = "size-20" }) {
  const src = sitter?.avatarUrl || (isSlug(sitter?.id) ? `/avatars/${sitter.id}.jpg` : null);
  return (
    <span className={`${className} relative grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-cocoa bg-white`}>
      {sitter?.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={sitter.avatarUrl} alt={`Ảnh của ${sitter?.name || "bảo mẫu"}`} className="size-full object-cover" />
      ) : src ? (
        <Image src={src} alt={`Ảnh của ${sitter?.name || "bảo mẫu"}`} fill sizes="112px" className="object-cover" />
      ) : (
        <span className="font-display text-xl font-extrabold text-cocoa">{initialsOf(sitter?.name)}</span>
      )}
    </span>
  );
}
