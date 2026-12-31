import AdminDisputes from "./_components/AdminDisputes";

export const metadata = { title: "Khiếu nại | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminDisputes />;
}
