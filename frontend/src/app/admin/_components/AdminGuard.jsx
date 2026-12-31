"use client";

import { useSession } from "@/lib/session";
import AdminLoginForm from "./AdminLoginForm";

// Chưa đăng nhập hoặc đang dùng tài khoản khách/bảo mẫu: hiện form đăng nhập quản trị ngay tại chỗ, không chuyển trang.
// Đăng nhập admin xong thì trang đang mở tự hiện ra. Phiên của khách giữ nguyên cho tới khi họ đăng nhập tài khoản khác.
export default function AdminGuard({ children }) {
  const { ready, isAdmin } = useSession();
  if (!ready) return <p role="status" className="grid min-h-dvh place-items-center text-admin-mute">Đang kiểm tra quyền truy cập...</p>;
  return isAdmin ? children : <AdminLoginForm />;
}
