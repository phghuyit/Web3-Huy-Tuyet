import Link from "next/link";
import Field, { PasswordField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/Form";
export default function LoginForm() {
  return (
    <>
      <h1 className="text-4xl font-extrabold">Đăng nhập</h1>
      <p className="mt-1 text-cocoa/75">Mừng bạn quay lại. Các bé nhắc bạn nãy giờ đó.</p>

      <div className="mt-6 space-y-4">
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={255} />
        <PasswordField autoComplete="current-password" />
        <SubmitButton>Đăng nhập</SubmitButton>
      </div>

      <p className="mt-6 text-center text-sm">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="font-extrabold underline underline-offset-4">
          Tạo tài khoản
        </Link>
      </p>
    </>
  );
}
