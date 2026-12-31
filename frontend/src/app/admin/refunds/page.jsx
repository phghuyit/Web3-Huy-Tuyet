import AdminRefunds from "./_components/AdminRefunds";

export const metadata = { title: "Hoàn tiền | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminRefunds />;
}
