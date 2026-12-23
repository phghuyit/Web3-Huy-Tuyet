import SectionTitle from "@/components/home/SectionTitle";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import OrderList from "./_components/OrderList";

export const metadata = { title: "Đơn của tôi | PawMew" };

export default function OrdersPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl px-5 py-10">
        <SectionTitle as="h1" title="Đơn của tôi">Theo dõi các đơn đặt lịch, thanh toán và nhật ký chăm sóc của bé.</SectionTitle>
        <OrderList />
      </main>
      <SiteFooter />
    </>
  );
}
