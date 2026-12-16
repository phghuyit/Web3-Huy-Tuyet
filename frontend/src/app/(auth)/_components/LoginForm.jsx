"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Field, { PasswordField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/Form";
import { DEMO_ACCOUNT, nameFromEmail, useSession } from "@/lib/session";
import { useTagName } from "./AuthTag";

const EMAIL_OK = /^\S+@\S+\.\S+$/;

export default function LoginForm() {
  const router = useRouter();
  const { login } = useSession();
  const [values, setValues] = useState({ email: "", password: "" });

  // Thẻ "Chào sen" chỉ đổi thành tên khi đã nhập đủ email hợp lệ và mật khẩu
  const name = EMAIL_OK.test(values.email) && values.password ? nameFromEmail(values.email) : "";
  useTagName(name);

  // DỮ LIỆU MẪU: nếu để trống thì bấm Đăng nhập sẽ tự điền tài khoản mẫu. Thay bằng gọi API đăng nhập thật sau.
  const submit = () => {
    const filled = values.email && values.password ? values : { email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password };
    setValues(filled);
    const delay = values.email && values.password ? 600 : 1500; // chờ để thấy thẻ đổi tên
    setTimeout(() => {
      login({ name: nameFromEmail(filled.email), email: filled.email });
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next?.startsWith("/") && !next.startsWith("//") ? next : "/");
    }, delay);
  };

  return (
    <>
      <h1 className="text-4xl font-extrabold">Đăng nhập</h1>
      <p className="mt-1 text-cocoa/75">Mừng bạn quay lại. Các bé nhắc bạn nãy giờ đó.</p>

      <div className="mt-6 space-y-4">
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={255} value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
        <PasswordField autoComplete="current-password" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} />
        <SubmitButton onClick={submit}>Đăng nhập</SubmitButton>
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
