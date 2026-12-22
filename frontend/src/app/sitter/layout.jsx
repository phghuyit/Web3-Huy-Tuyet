import SitterShell from "./_components/SitterShell";

// Mọi trang /sitter/* dùng header riêng của bảo mẫu, không dùng header/footer của khách
export default function SitterLayout({ children }) {
  return <SitterShell>{children}</SitterShell>;
}
