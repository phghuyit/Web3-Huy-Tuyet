"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import HomeLink from "./HomeLink";

// Mục đang xem: trang riêng (vd /services) khớp theo đường dẫn; trang chủ thì theo mục đang nằm giữa màn hình (scroll-spy)
function useActiveHref(items) {
  const pathname = usePathname();
  const [section, setSection] = useState(null);

  useEffect(() => {
    if (pathname !== "/") return;
    const ids = items.map((item) => item.href).filter((href) => href.startsWith("/#")).map((href) => href.slice(2));

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // Cuộn tới đáy trang thì mục cuối (Liên hệ) sáng lên
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = ids.at(-1) ?? current;
      setSection(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname, items]);

  if (pathname === "/") return section ? `/#${section}` : "/";
  if (pathname === "/services") return "/#dich-vu";
  return null;
}

export default function NavLinks({ items, itemClass, activeClass = "bg-peach" }) {
  const active = useActiveHref(items);

  return items.map((item) => {
    const isActive = item.href === active;
    const props = {
      className: `${itemClass} ${isActive ? activeClass : ""}`,
      "aria-current": isActive ? "page" : undefined,
    };
    return item.href === "/" ? (
      <HomeLink key={item.href} {...props}>
        {item.label}
      </HomeLink>
    ) : (
      <Link key={item.href} href={item.href} {...props}>
        {item.label}
      </Link>
    );
  });
}
