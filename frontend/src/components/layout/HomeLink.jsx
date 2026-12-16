"use client";

import Link from "next/link";

// Link về trang chủ: nếu đang ở trang chủ thì cuộn lên đầu trang và bỏ #hash khỏi URL
export default function HomeLink({ onClick, ...props }) {
  return (
    <Link
      href="/"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (window.location.pathname === "/") {
          event.preventDefault();
          window.history.replaceState(null, "", "/");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    />
  );
}
