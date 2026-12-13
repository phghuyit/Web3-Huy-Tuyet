import Link from "next/link";
import Field, { PasswordField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/Form";
export default function RegisterForm() {
  return (
    <>
      <h1 className="text-4xl font-extrabold">Tạo tài khoản</h1>
      <p className="mt-1 text-cocoa/75">Vài thông tin thôi, rồi mình làm quen với bé của bạn nha.</p>

      <div className="mt-6 space-y-4">
        <Field label="Họ và tên" name="fullName" autoComplete="name" maxLength={255} />
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={255} />
        <Field label="Số điện thoại (không bắt buộc)" name="phone" type="tel" autoComplete="tel" maxLength={20} />
        <PasswordField autoComplete="new-password" hint="Ít nhất 8 ký tự." />
        <SubmitButton>Tạo tài khoản</SubmitButton>
      </div>

      <p className="mt-6 text-center text-sm">
        Có tài khoản rồi?{" "}
        <Link href="/login" className="font-extrabold underline underline-offset-4">
          Đăng nhập
        </Link>
      </p>
    </>
  );
}
