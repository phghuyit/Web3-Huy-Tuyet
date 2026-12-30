"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { useAdmin } from "@/lib/admin";
import { useSession } from "@/lib/session";
import { dateTime, matches } from "./format";
import { Avatar, Empty } from "./ui";

const NAV = [
  { items: [{ href: "/admin", icon: "home", label: "Tổng quan" }] },
  {
    title: "Vận hành",
    items: [
      { href: "/admin/sitters", icon: "shield", label: "Duyệt bảo mẫu", count: (d) => d.sitters.filter((s) => s.kycStatus === "PENDING").length },
      { href: "/admin/users", icon: "user", label: "Người dùng" },
      { href: "/admin/bookings", icon: "calendar", label: "Đơn đặt lịch" },
    ],
  },
  {
    title: "Tài chính",
    items: [
      { href: "/admin/payments", icon: "swap", label: "Giao dịch VNPay" },
      { href: "/admin/disputes", icon: "alert", label: "Khiếu nại", count: (d) => d.payments.filter((p) => p.payoutStatus === "DISPUTED").length },
      { href: "/admin/payouts", icon: "wallet", label: "Chi trả bảo mẫu", count: (d) => new Set(d.payments.filter((p) => p.payoutStatus === "READY_FOR_PAYOUT").map((p) => p.sitterId)).size },
      { href: "/admin/refunds", icon: "reply", label: "Hoàn tiền", count: (d) => d.refunds.filter((r) => r.status !== "COMPLETED").length },
    ],
  },
  {
    title: "Nội dung",
    items: [
      { href: "/admin/news", icon: "edit", label: "Tin tức" },
      { href: "/admin/categories", icon: "tag", label: "Danh mục" },
    ],
  },
  { title: "Hệ thống", items: [{ href: "/admin/roles", icon: "lock", label: "Phân quyền" }] },
];

function Sidebar({ onNavigate }) {
  const pathname = usePathname();
  const data = useAdmin();
  return (
    <nav aria-label="Quản trị" className="flex flex-col gap-0.5 px-3.5 pt-5 pb-8 text-[#c9ccd4]">
      <p className="px-3 pb-3.5 text-lg font-bold text-white">PawMew Quản trị</p>
      {NAV.map((group, i) => (
        <div key={group.title ?? i} className="flex flex-col gap-0.5">
          {group.title && <p className="px-3 pt-4 pb-1.5 text-xs text-[#a3a7b2]">{group.title}</p>}
          {group.items.map((item) => {
            const active = pathname === item.href;
            const count = item.count?.(data) ?? 0;
            return (
              <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors ${active ? "bg-admin-accent text-white" : "hover:bg-white/8 hover:text-white"}`}>
                <Icon name={item.icon} className="size-4.5 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {count > 0 && <span className={`rounded-full px-2 text-xs leading-5 font-semibold text-white ${active ? "bg-[#8f3012]" : "bg-[#3a3d48]"}`}>{count}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

// Nút mở bảng nhỏ, đóng khi bấm ra ngoài hoặc Esc
function Popover({ label, button, className, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e) => !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={`cursor-pointer ${className}`}>{button}</button>
      {open && <div className="absolute top-full right-0 z-30 mt-2 rounded-xl border border-admin-line2 bg-white p-2 shadow-lg">{children(() => setOpen(false))}</div>}
    </div>
  );
}

// Tìm nhanh đơn và người dùng, bấm kết quả thì mở trang tương ứng với từ khóa đó
function GlobalSearch() {
  const { bookings, users, setQuery } = useAdmin();
  const router = useRouter();
  const [text, setText] = useState("");
  const go = (page, value) => {
    setQuery(page, value);
    setText("");
    router.push(`/admin/${page}`);
  };
  const foundBookings = text.trim() ? bookings.filter((b) => matches(text, b.bookingCode, b.customerName, b.sitterName)).slice(0, 5) : [];
  const foundUsers = text.trim() ? users.filter((u) => matches(text, u.fullName, u.email, u.phone)).slice(0, 5) : [];
  const row = "block w-full cursor-pointer rounded-lg px-3 py-2 text-left hover:bg-admin-bg";
  return (
    <form
      role="search"
      className="relative min-w-0 flex-1 sm:max-w-80"
      onKeyDown={(e) => e.key === "Escape" && setText("")}
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) go(!foundBookings.length && foundUsers.length ? "users" : "bookings", text.trim());
      }}
    >
      <label className="flex min-h-11 items-center gap-2.5 rounded-lg border border-admin-line2 bg-white px-3.5 text-admin-mute focus-within:border-admin-accent">
        <Icon name="search" className="size-4.5 shrink-0" />
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label="Tìm mã đơn, tên, email" placeholder="Tìm mã đơn, tên, email" className="min-w-0 flex-1 bg-transparent text-admin-ink outline-none placeholder:text-admin-mute" />
      </label>
      {text.trim() && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 rounded-xl border border-admin-line2 bg-white p-2 shadow-lg">
          {foundBookings.map((b) => (
            <button key={b.id} type="button" className={row} onClick={() => go("bookings", b.bookingCode)}>
              <span className="block font-semibold">{b.bookingCode}</span>
              <span className="block text-[13px] text-admin-mute">{b.customerName}, bảo mẫu {b.sitterName}</span>
            </button>
          ))}
          {foundUsers.map((u) => (
            <button key={u.id} type="button" className={row} onClick={() => go("users", u.email)}>
              <span className="block font-semibold">{u.fullName}</span>
              <span className="block text-[13px] text-admin-mute">{u.email}</span>
            </button>
          ))}
          {!foundBookings.length && !foundUsers.length && <p className="px-3 py-2 text-admin-mute">Không tìm thấy kết quả.</p>}
        </div>
      )}
    </form>
  );
}

// Trang mở ra khi bấm thông báo, theo reference_type; SYSTEM không có trang đích
const NOTICE_PAGE = { BOOKING: "/admin/bookings", PAYMENT: "/admin/payments", REFUND: "/admin/refunds", SITTER_PROFILE: "/admin/sitters", NEWS: "/admin/news" };

function Notifications() {
  const { notifications, readNotifications, readNotification, removeNotification, bookings, payments, setQuery } = useAdmin();
  const router = useRouter();
  const openNotice = (n, close) => {
    readNotification(n.id);
    let page = NOTICE_PAGE[n.referenceType];
    if (!page) return;
    if (n.referenceType === "BOOKING") setQuery("bookings", bookings.find((b) => b.id === n.referenceId)?.bookingCode ?? "");
    if (n.referenceType === "PAYMENT" && payments.find((p) => p.id === n.referenceId)?.payoutStatus === "DISPUTED") page = "/admin/disputes";
    close();
    router.push(page);
  };
  const unread = notifications.filter((n) => !n.isRead).length;
  return (
    <Popover label={unread ? `Thông báo, ${unread} chưa đọc` : "Thông báo"} className="relative grid size-11 place-items-center rounded-lg border border-admin-line2 bg-white hover:bg-admin-bg" button={<><Icon name="bell" />{unread > 0 && <span className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-white bg-admin-accent" />}</>}>
      {(close) => (
        <div className="w-80 max-w-[calc(100vw-3rem)]">
          <div className="flex items-center justify-between px-3 py-1.5">
            <p className="font-bold">Thông báo</p>
            {unread > 0 && <button type="button" onClick={readNotifications} className="min-h-9 cursor-pointer text-[13px] font-semibold text-admin-accent hover:underline">Đánh dấu đã đọc</button>}
          </div>
          {notifications.length === 0 ? (
            <Empty icon="bell" title="Chưa có thông báo" />
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {notifications.map((n) => (
                <li key={n.id} className={`mb-1 flex items-start rounded-lg ${n.isRead ? "" : "bg-admin-sel"}`}>
                  <button type="button" onClick={() => openNotice(n, close)} className="min-w-0 flex-1 cursor-pointer rounded-lg px-3 py-2 text-left hover:bg-admin-bg">
                    <span className="block font-semibold">{n.title}</span>
                    <span className="block text-[13px]">{n.content}</span>
                    <span className="block text-[13px] text-admin-mute">{dateTime(n.createdAt)}</span>
                  </button>
                  <button type="button" aria-label={`Xóa thông báo ${n.title}`} onClick={() => removeNotification(n.id)} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-admin-mute hover:bg-admin-bg hover:text-admin-ink"><Icon name="close" className="size-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Popover>
  );
}

function Account() {
  const { user, logout } = useSession();
  const router = useRouter();
  const name = user?.name ?? "Quản trị viên";
  const row = "flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left font-medium hover:bg-admin-bg";
  return (
    <Popover label="Tài khoản" className="grid place-items-center rounded-full" button={<Avatar name={name} src={user?.avatar} className="size-11 text-sm" />}>
      {(close) => (
        <div className="w-60">
          <div className="border-b border-admin-line px-3 pt-1 pb-2.5">
            <p className="font-semibold">{name}</p>
            {user?.email && <p className="text-[13px] break-all text-admin-mute">{user.email}</p>}
          </div>
          <Link href="/" onClick={close} className={row}><Icon name="globe" className="size-4.5" />Về trang PawMew</Link>
          {user && (
            <button type="button" className={row} onClick={() => { logout(); router.push("/login"); }}>
              <Icon name="logout" className="size-4.5" />Đăng xuất
            </button>
          )}
        </div>
      )}
    </Popover>
  );
}

// Khung chung của /admin/*: menu trái (màn hẹp thì thành ngăn kéo) + thanh trên.
// TODO: khi có JWT thật, chỉ cho vào khi token có ROLE_ADMIN. Phiên đăng nhập mẫu hiện chưa có vai trò nên chưa chặn được.
export default function AdminShell({ children }) {
  const drawer = useRef(null);
  return (
    <div className="flex min-h-dvh">
      <div className="sticky top-0 hidden h-dvh w-60 shrink-0 overflow-y-auto bg-admin-side lg:block">
        <Sidebar />
      </div>
      <dialog ref={drawer} aria-label="Menu quản trị" onClick={(e) => e.target === e.currentTarget && drawer.current.close()} className="m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-y-auto bg-admin-side p-0 backdrop:bg-[#22242b]/50 lg:hidden">
        <button type="button" aria-label="Đóng menu" onClick={() => drawer.current.close()} className="absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-lg text-white hover:bg-white/10"><Icon name="close" /></button>
        <Sidebar onNavigate={() => drawer.current.close()} />
      </dialog>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 px-4 pt-5 sm:px-7">
          <button type="button" aria-label="Mở menu" onClick={() => drawer.current.showModal()} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg border border-admin-line2 bg-white lg:hidden"><Icon name="menu" /></button>
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-3">
            <Notifications />
            <Account />
          </div>
        </header>
        <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-10 sm:px-7">{children}</main>
      </div>
    </div>
  );
}
