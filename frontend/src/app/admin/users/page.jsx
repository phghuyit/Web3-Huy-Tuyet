import AdminUsers from "./_components/AdminUsers";

export const metadata = { title: "Người dùng | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminUsers />;
}
