import { Paw } from "@/components/art/Doodles";

// as: thẻ tiêu đề ("h2" cho các mục trong trang, "h1" khi là tiêu đề chính của cả trang)
export default function SectionTitle({ title, children, center = false, as: Heading = "h2" }) {
  return (
    <div className={`reveal max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <Heading className="text-4xl leading-tight font-extrabold text-balance sm:text-5xl">
        {title} <Paw className="inline size-7 rotate-12 text-pink" />
      </Heading>
      {children && <p className="mt-3 text-lg text-cocoa/75">{children}</p>}
    </div>
  );
}
