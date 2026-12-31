import AdminSitters from "./_components/AdminSitters";

export const metadata = { title: "Duyệt bảo mẫu | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminSitters />;
}
