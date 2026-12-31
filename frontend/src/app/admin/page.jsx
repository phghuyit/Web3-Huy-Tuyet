import AdminOverview from "./_components/AdminOverview";

export const metadata = { title: "Tổng quan | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminOverview />;
}
