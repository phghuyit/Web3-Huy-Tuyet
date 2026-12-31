import AdminCategories from "./_components/AdminCategories";

export const metadata = { title: "Danh mục | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminCategories />;
}
