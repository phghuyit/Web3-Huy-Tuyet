import "./fonts.css";
import "./globals.css";
import SitterFormProvider from "@/components/sitter/SitterFormProvider";
import { OrdersProvider } from "@/lib/orders";
import { PetsProvider } from "@/lib/pets";
import { SessionProvider } from "@/lib/session";

export const metadata = {
  title: "PawMew – Ngôi nhà thứ hai của bé",
  description: "PawMew trông giữ và chăm sóc chó mèo khi bạn về quê, du lịch, công tác hay bận việc.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col"><SessionProvider>
          <PetsProvider>
            <OrdersProvider>
              <SitterFormProvider>{children}</SitterFormProvider>
            </OrdersProvider>
          </PetsProvider>
        </SessionProvider></body>
    </html>
  );
}
