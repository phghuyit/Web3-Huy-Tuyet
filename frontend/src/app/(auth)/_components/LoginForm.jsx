"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Field, { PasswordField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/Form";
import { hasAdminRole, nameFromEmail, useSession } from "@/lib/session";
import { useTagName } from "./AuthTag";

const EMAIL_OK = /^\S+@\S+\.\S+$/;

// Vừa đăng ký xong thì được chuyển tới /login?registered=1
function RegisteredNotice() {
  if (useSearchParams().get("registered") !== "1") return null;
  return (
    <p role="status" className="mt-4 rounded-2xl border-2 border-cocoa bg-mint px-4 py-3 text-sm font-bold">
      Tạo tài khoản thành công. Đăng nhập để bắt đầu nhé!
    </p>
  );
}

export default function LoginForm() {
  const router = useRouter();
  const { login } = useSession();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Thẻ "Chào sen" chỉ đổi thành tên khi đã nhập đủ email hợp lệ và mật khẩu
  const name = EMAIL_OK.test(values.email) && values.password ? nameFromEmail(values.email) : "";
  useTagName(name);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!EMAIL_OK.test(values.email.trim())) {
      setError("Vui lòng nhập email hợp lệ.");
      return;
    }
    if (values.password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }
    setSubmitting(true);
    try {
      const profile = await login(values);
      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : null;
      router.push(safeNext ?? (hasAdminRole(profile) ? "/admin" : "/"));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-4xl font-extrabold">Đăng nhập</h1>
      <p className="mt-1 text-cocoa/75">Mừng bạn quay lại. Các bé nhắc bạn nãy giờ đó.</p>
      <Suspense fallback={null}>
        <RegisteredNotice />
      </Suspense>

      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {error && (
          <p role="alert" className="rounded-2xl border-2 border-alert bg-alert/10 px-4 py-3 text-sm font-bold text-alert">
            {error}
          </p>
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={255} value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
        <PasswordField autoComplete="current-password" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} />
        <SubmitButton type="submit" disabled={submitting}>
          {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="font-extrabold underline underline-offset-4">
          Tạo tài khoản
        </Link>
      </p>
    </>
  );
}
