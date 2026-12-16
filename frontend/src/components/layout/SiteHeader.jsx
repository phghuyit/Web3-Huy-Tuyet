

import Link from "next/link";

import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import { NAV } from "@/lib/mock/home";

import AccountMenu from "@/components/session/AccountMenu";
import NavLinks from "./NavLinks";
import Logo from "./Logo";

const MOBILE_ITEMS = [...NAV, { href: "/login", label: "Đăng nhập" }];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-cocoa/10 bg-cream">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5">
        <Logo />
        <nav aria-label="Chính" className="hidden lg:flex xl:gap-1">
          <NavLinks items={NAV} itemClass="rounded-full px-2 py-2 font-bold whitespace-nowrap hover:bg-peach xl:px-3" />
        </nav>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <AccountMenu />
          <div className="hidden sm:block">
            <Link href="/#dat-lich" className={button("pink", "sm")}>
              Đặt lịch gửi bé
            </Link>
          </div>
          <details className="relative lg:hidden"><summary aria-label="Menu" className="grid size-11 cursor-pointer list-none place-items-center rounded-full border-2 border-cocoa bg-white"><Icon name="menu" /></summary><nav aria-label="Trên điện thoại" className="absolute right-0 top-14 flex w-64 flex-col gap-1 rounded-2xl border-2 border-cocoa bg-cream p-3 shadow-soft"><NavLinks items={MOBILE_ITEMS} itemClass="rounded-2xl px-4 py-3 font-bold hover:bg-peach" /></nav></details>
        </div>
      </div>
    </header>
  );
}
