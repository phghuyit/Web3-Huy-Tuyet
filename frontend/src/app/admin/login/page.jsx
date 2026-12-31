import { redirect } from "next/navigation";

export const metadata = { title: "Đăng nhập quản trị | PawMew" };
export const instant = false;

// AdminGuard tự hiện form khi chưa đăng nhập admin; đăng nhập xong thì từ đây về trang Tổng quan
export default function AdminLoginPage() {
  redirect("/admin");
}
