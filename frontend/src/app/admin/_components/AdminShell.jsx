"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { useAdmin } from "@/lib/admin";
import { useSession } from "@/lib/session";
import { matches } from "./format";
import Notifications from "./Notifications";
import Popover from "./Popover";
import { Avatar } from "./ui";

const NAV = [
  { items: [{ href: "/admin", icon: "home", label: "Tổng quan" }] },
  {
    title: "Vận hành",
    icon: "inbox",
    items: [
      { href: "/admin/sitters", label: "Duyệt bảo mẫu", count: (d) => d.sitters.filter((s) => s.kycStatus === "PENDING").length },
      { href: "/admin/users", label: "Người dùng" },
      { href: "/admin/bookings", label: "Đơn đặt lịch" },
    ],
  },
  {
    title: "Tài chính",
    icon: "bank",
    items: [
      { href: "/admin/payments", label: "Giao dịch VNPay" },
      { href: "/admin/disputes", label: "Khiếu nại", count: (d) => d.payments.filter((p) => p.payoutStatus === "DISPUTED").length },
      { href: "/admin/payouts", label: "Chi trả bảo mẫu", count: (d) => new Set(d.payments.filter((p) => p.payoutStatus === "READY_FOR_PAYOUT").map((p) => p.sitterId)).size },
      { href: "/admin/refunds", label: "Hoàn tiền", count: (d) => d.refunds.filter((r) => r.status !== "COMPLETED").length },
    ],
  },
  {
    title: "Nội dung",
    icon: "edit",
    items: [
      { href: "/admin/news", label: "Tin tức" },
      { href: "/admin/categories", label: "Danh mục" },
    ],
  },
  { title: "Hệ thống", icon: "settings", items: [{ href: "/admin/roles", label: "Phân quyền" }] },
];

function Count({ value, active }) {
  if (!value) return null;
  return <span className={`rounded-full px-2 text-xs leading-5 font-semibold text-white ${active ? "bg-[#8f3012]" : "bg-[#3a3d48]"}`}>{value}</span>;
}

// Mỗi lúc chỉ mở một nhóm; chuyển trang thì tự mở nhóm chứa trang đó
function Sidebar({ onNavigate }) {
  const { logout } = useSession(); // đăng xuất xong AdminGuard tự hiện form đăng nhập
  const pathname = usePathname();
  const data = useAdmin();
  const id = useId();
  const [picked, setPicked] = useState(null); // { path, title }: nhóm người dùng tự mở/đóng khi đang ở trang path
  const current = NAV.find((group) => group.items.some((item) => item.href === pathname))?.title;
  const openTitle = picked?.path === pathname ? picked.title : current;
  const row = "flex min-h-11 w-full items-center gap-3 rounded-lg pr-3 text-left font-medium transition-colors";
  const idle = "hover:bg-white/8 hover:text-white";
  const link = (item, inGroup) => {
    const active = pathname === item.href;
    return (
      <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`${row} ${inGroup ? "pl-10.5" : "pl-3"} ${active ? "bg-admin-accent text-white" : idle}`}>
        {!inGroup && <Icon name={item.icon} className="size-4.5 shrink-0" />}
        <span className="flex-1">{item.label}</span>
        <Count value={item.count?.(data)} active={active} />
      </Link>
    );
  };
  return (
    <nav aria-label="Quản trị" className="flex min-h-full flex-col gap-1 px-3.5 pt-5 pb-5 text-[#c9ccd4]">
      <p className="px-3 pb-3.5 text-lg font-bold text-white">PawMew Quản trị</p>
      {NAV.map((group, i) => {
        if (!group.title) return group.items.map((item) => link(item));
        const open = group.title === openTitle;
        return (
          <div key={group.title}>
            <button type="button" aria-expanded={open} aria-controls={`${id}-${i}`} onClick={() => setPicked({ path: pathname, title: open ? null : group.title })} className={`${row} cursor-pointer pl-3 ${idle} ${group.title === current ? "text-white" : ""}`}>
              <Icon name={group.icon} className="size-4.5 shrink-0" />
              <span className="flex-1">{group.title}</span>
              {/* Nhóm đang đóng vẫn báo tổng số việc cần xử lý bên trong */}
              {!open && <Count value={group.items.reduce((n, item) => n + (item.count?.(data) ?? 0), 0)} />}
              <Icon name="chevron" className={`size-4 shrink-0 transition-transform ${open ? "" : "-rotate-90"}`} />
            </button>
            <div id={`${id}-${i}`} hidden={!open} className="space-y-0.5 pt-0.5">{group.items.map((item) => link(item, true))}</div>
          </div>
        );
      })}
      <div className="mt-auto pt-6">
        <div className="border-t border-white/12 pt-3">
          <button type="button" onClick={logout} className={`${row} cursor-pointer pl-3 ${idle}`}>
            <Icon name="logout" className="size-4.5 shrink-0" />Đăng xuất
          </button>
        </div>
      </div>
    </nav>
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

function Account() {
  const { user, logout } = useSession();
  const name = user?.name ?? "Quản trị viên";
  const row = "flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left font-medium hover:bg-admin-bg";
  return (
    <Popover label="Tài khoản" className="grid place-items-center rounded-full" button={<Avatar name={name} src={user?.avatar} className="size-11 text-sm" />}>
      {() => (
        <div className="w-60">
          <div className="border-b border-admin-line px-3 pt-1 pb-2.5">
            <p className="font-semibold">{name}</p>
            {user?.email && <p className="text-[13px] break-all text-admin-mute">{user.email}</p>}
          </div>
          <button type="button" className={row} onClick={logout}><Icon name="logout" className="size-4.5" />Đăng xuất</button>
        </div>
      )}
    </Popover>
  );
}

// Khung chung của /admin/*: menu trái (màn hẹp thì thành ngăn kéo) + thanh trên.
export default function AdminShell({ children }) {
  const drawer = useRef(null);
  const { loading, failed, reload } = useAdmin();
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
        <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-10 sm:px-7">
          {failed.length > 0 && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#fce4e2] px-3.5 py-3 text-[#8c2019]">
              <p>Không tải được {failed.map((f) => f.label).join(", ")}. {[...new Set(failed.map((f) => f.reason))].join(" ")}</p>
              <button type="button" onClick={() => reload()} className="min-h-9 cursor-pointer font-semibold underline">Tải lại</button>
            </div>
          )}
          {loading ? <p role="status" className="py-20 text-center text-admin-mute">Đang tải dữ liệu...</p> : children}
        </main>
      </div>
    </div>
  );
}
