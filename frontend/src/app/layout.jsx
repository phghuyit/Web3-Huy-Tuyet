import "./fonts.css";
import "./globals.css";

export const metadata = {
  title: "PawMew – Ngôi nhà thứ hai của bé",
  description: "PawMew trông giữ và chăm sóc chó mèo khi bạn về quê, du lịch, công tác hay bận việc.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
