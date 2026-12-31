import AdminBookings from "./_components/AdminBookings";

export const metadata = { title: "Đơn đặt lịch | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminBookings />;
}
