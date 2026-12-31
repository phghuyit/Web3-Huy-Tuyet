import AdminRoles from "./_components/AdminRoles";

export const metadata = { title: "Phân quyền | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminRoles />;
}
