import AdminPayouts from "./_components/AdminPayouts";

export const metadata = { title: "Chi trả bảo mẫu | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminPayouts />;
}
