import AdminNews from "./_components/AdminNews";

export const metadata = { title: "Tin tức | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminNews />;
}
