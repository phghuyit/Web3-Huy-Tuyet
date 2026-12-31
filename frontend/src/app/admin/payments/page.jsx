import AdminPayments from "./_components/AdminPayments";

export const metadata = { title: "Giao dịch VNPay | PawMew Quản trị" };
export const instant = false; // AdminGuard kiểm tra quyền ở trình duyệt trước khi hiện trang

export default function Page() {
  return <AdminPayments />;
}
