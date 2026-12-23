"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Paw } from "@/components/art/Doodles";
import { CatFace } from "@/components/art/Mascots";
import Icon from "@/components/ui/Icon";
import { MOCK_SITTER_PENDING_COUNT, MOCK_SITTER_UNREAD_MESSAGES } from "@/lib/mock/sitter";
import { useSession } from "@/lib/session";
import { NOTIFICATION_ICONS, NOTIFICATION_TONES, timeAgo, useSitterNotifications } from "@/lib/sitterNotifications";
import { isActiveSitterHref, SITTER_ACCOUNT, SITTER_HEADER, SITTER_SIDEBAR, SITTER_TABS } from "@/lib/sitterNav";

// TODO (nối backend): số đơn PENDING_SITTER gửi tới bảo mẫu (booking-service) và số tin nhắn chưa đọc
const BADGES = { requests: MOCK_SITTER_PENDING_COUNT, messages: MOCK_SITTER_UNREAD_MESSAGES };

const MENU_ITEM = "flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left font-bold transition-colors hover:bg-lilac/60";
const PANEL = "modal-pop absolute top-full z-40 mt-2 whitespace-normal rounded-[24px] border border-cocoa/10 bg-white p-2 shadow-soft";

// Mở/đóng menu xổ xuống: bấm ra ngoài hoặc Esc thì đóng
function useDropdown() {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event) => !box.current?.contains(event.target) && setOpen(false);
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return { open, setOpen, box };
}

function Badge({ count, className = "" }) {
  if (!count) return null;
  return <span className={`grid min-w-5 place-items-center rounded-full bg-alert px-1 text-[11px] leading-5 font-extrabold text-white ${className}`}>{count > 99 ? "99+" : count}</span>;
}

// Chữ cái đầu của tên làm ảnh đại diện. TODO (nối backend): ảnh đại diện thật từ identity-pet-service
function Avatar({ name, className = "size-10 text-sm" }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-grape font-extrabold text-white ${className}`}>
      {initials || "?"}
    </span>
  );
}

function SitterLogo() {
  return (
    <Link href="/sitter" className="inline-flex shrink-0 items-center gap-2" aria-label="PawMew Bảo mẫu, về trang tổng quan">
      <span className="grid size-10 -rotate-6 place-items-center rounded-[40%_45%_40%_50%] bg-lilac text-grape">
        <Paw className="size-6" />
      </span>
      <span className="hidden font-display text-2xl font-extrabold min-[420px]:inline sm:text-3xl">PawMew</span>
      <span className="rounded-full bg-grape px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap text-white">Bảo mẫu</span>
    </Link>
  );
}

function Bell() {
  const { open, setOpen, box } = useDropdown();
  const { items, unread, markRead } = useSitterNotifications();
  const [now, setNow] = useState(0);

  const toggle = () => {
    setNow(Date.now());
    setOpen(!open);
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label={unread ? `Thông báo, ${unread} chưa đọc` : "Thông báo"}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className={`relative grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-lilac/60 ${open ? "bg-lilac/60" : ""}`}
      >
        <Icon name="bell" />
        <Badge count={unread} className="absolute top-0.5 right-0.5" />
      </button>
      {open && (
        <div role="menu" aria-label="Thông báo" className={`${PANEL} -right-14 w-[min(23rem,calc(100vw-2rem))] sm:right-0`}>
          <div className="flex items-center justify-between px-3 pt-1 pb-2">
            <p className="font-display text-lg font-bold">Thông báo</p>
            {unread > 0 && (
              <button type="button" onClick={() => markRead()} className="cursor-pointer rounded-full px-2 py-1 text-xs font-bold text-grape hover:bg-lilac/60">
                Đánh dấu đã đọc
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="px-3 pb-3 text-sm text-cocoa/80">Chưa có thông báo nào. Đơn mới, tin nhắn và đánh giá sẽ hiện ở đây.</p>
          ) : (
            <ul className="max-h-96 space-y-1 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    role="menuitem"
                    onClick={() => {
                      markRead(item.id);
                      setOpen(false);
                    }}
                    className={`flex gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-lilac/60 ${item.read ? "" : "bg-lilac/30"}`}
                  >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${NOTIFICATION_TONES[item.type] ?? "bg-cream"}`}>
                      <Icon name={NOTIFICATION_ICONS[item.type] ?? "bell"} className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm leading-snug ${item.read ? "" : "font-bold"}`}>{item.text}</span>
                      <span className="mt-0.5 block text-xs text-cocoa/70">{timeAgo(item.at, now)}</span>
                    </span>
                    {!item.read && <span aria-label="Chưa đọc" className="mt-1.5 size-2.5 shrink-0 rounded-full bg-grape" />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function AccountMenu() {
  const router = useRouter();
  const { user, setMode, logout } = useSession();
  const { open, setOpen, box } = useDropdown();

  const toCustomer = () => {
    setOpen(false);
    setMode("customer");
    router.push("/");
  };
  const signOut = () => {
    setOpen(false);
    logout();
    router.push("/");
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Tài khoản ${user.name}`}
        onClick={() => setOpen(!open)}
        className={`flex cursor-pointer items-center gap-2 rounded-full p-1 transition-colors hover:bg-lilac/60 sm:pr-3 ${open ? "bg-lilac/60" : ""}`}
      >
        <Avatar name={user.name} />
        <span className="hidden max-w-36 truncate font-extrabold md:inline">{user.name}</span>
        <Icon name="chevron" className={`hidden size-4 transition-transform sm:block ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div role="menu" aria-label="Tài khoản" className={`${PANEL} right-0 w-72`}>
          <div className="flex items-center gap-3 px-3 pt-2 pb-3">
            <Avatar name={user.name} className="size-11" />
            <div className="min-w-0">
              <p className="truncate font-extrabold">{user.name}</p>
              <p className="truncate text-sm text-cocoa/80">{user.email}</p>
            </div>
          </div>
          <p className="mx-3 mb-2 rounded-xl bg-lilac/50 px-3 py-1.5 text-xs font-bold text-grape">Đang ở chế độ Bảo mẫu</p>
          {SITTER_ACCOUNT.map((item) => (
            <Link key={item.href} href={item.href} role="menuitem" onClick={() => setOpen(false)} className={MENU_ITEM}>
              <Icon name={item.icon} className="size-5 shrink-0" />
              {item.label}
            </Link>
          ))}
          <hr className="mx-3 my-2 border-cocoa/10" />
          <button type="button" role="menuitem" onClick={toCustomer} className={MENU_ITEM}>
            <Icon name="swap" className="size-5 shrink-0" />
            Chuyển sang chế độ Khách
          </button>
          <button type="button" role="menuitem" onClick={signOut} className={`${MENU_ITEM} text-alert`}>
            <Icon name="logout" className="size-5 shrink-0" />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}

// Danh sách 9 mục điều hướng, dùng cho sidebar và ngăn kéo menu
export function SitterNavList({ onNavigate }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {SITTER_SIDEBAR.map((item) => {
        const active = isActiveSitterHref(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 font-bold transition-colors ${active ? "bg-grape text-white shadow-soft" : "hover:bg-lilac/60"}`}
            >
              <span className={`grid size-8 shrink-0 place-items-center rounded-xl ${active ? "bg-white/20" : "bg-lilac/40"}`}>
                <Icon name={item.icon} className="size-[18px]" />
              </span>
              <span className="flex-1">{item.label}</span>
              <Badge count={BADGES[item.slug]} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Sidebar bên trái (từ màn lg trở lên)
export function SitterSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <div className="sticky top-24 space-y-4 pb-8">
        <nav aria-label="Khu bảo mẫu" className="rounded-[24px] bg-white p-2 shadow-soft">
          <SitterNavList />
        </nav>
        <div className="relative overflow-hidden rounded-[24px] bg-lilac/60 p-4 pr-20">
          <p className="font-display font-bold">Mẹo nhỏ</p>
          <p className="mt-1 text-sm">Phản hồi đơn trong 1 giờ giúp hồ sơ của bạn được ưu tiên hiển thị.</p>
          <CatFace className="absolute -right-3 -bottom-3 w-24" fur="#ffd3b6" />
        </div>
      </div>
    </aside>
  );
}

// Ngăn kéo menu cho màn hẹp (dưới lg)
function Drawer({ onClose }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop fixed inset-0 z-50 h-dvh bg-[#2a2338]/40 backdrop-blur-[3px] lg:hidden" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <nav aria-label="Khu bảo mẫu" className="flex h-full w-[min(18rem,85vw)] flex-col overflow-y-auto bg-cream p-4 shadow-soft">
        <div className="mb-4 flex items-center justify-between gap-2">
          <SitterLogo />
          <button type="button" aria-label="Đóng menu" onClick={onClose} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-lilac/60">
            <Icon name="close" />
          </button>
        </div>
        <SitterNavList onNavigate={onClose} />
      </nav>
    </div>
  );
}

// Header của chế độ Bảo mẫu
export default function SitterHeader() {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);

  // Ngăn kéo nằm ngoài <header>: backdrop-blur của header sẽ giữ phần tử fixed bên trong lại trong khung header
  return (
    <>
    <header className="sticky top-0 z-30 border-b border-cocoa/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-1">
          <button type="button" aria-label="Mở menu" aria-expanded={drawer} onClick={() => setDrawer(true)} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-lilac/60 lg:hidden">
            <Icon name="menu" />
          </button>
          <SitterLogo />
        </div>

        <nav aria-label="Lối tắt" className="hidden items-center gap-1 lg:flex">
          {SITTER_HEADER.map((item) => {
            const active = isActiveSitterHref(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 font-bold whitespace-nowrap transition-colors ${active ? "bg-lilac text-grape" : "hover:bg-lilac/50"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <Bell />
          <AccountMenu />
        </div>
      </div>
    </header>
    {drawer && <Drawer onClose={() => setDrawer(false)} />}
    </>
  );
}

// Thanh tab dưới đáy màn hình điện thoại/tablet
export function SitterTabBar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Lối tắt" className="fixed inset-x-0 bottom-0 z-30 border-t border-cocoa/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {SITTER_TABS.map((item) => {
          const active = isActiveSitterHref(pathname, item.href);
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? "page" : undefined} className={`flex flex-col items-center gap-0.5 py-2 text-xs font-bold ${active ? "text-grape" : ""}`}>
                <span className={`relative grid h-8 w-12 place-items-center rounded-full ${active ? "bg-lilac" : ""}`}>
                  <Icon name={item.icon} />
                  <Badge count={BADGES[item.slug]} className="absolute -top-1 -right-1" />
                </span>
                {item.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
