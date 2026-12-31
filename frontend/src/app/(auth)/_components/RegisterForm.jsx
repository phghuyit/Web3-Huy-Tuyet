"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Field, { PasswordField } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/Form";
import { useSession } from "@/lib/session";

const EMAIL_OK = /^\S+@\S+\.\S+$/;

export default function RegisterForm() {
  const router = useRouter();
  const { register } = useSession();
  const [values, setValues] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!values.fullName.trim()) {
      setError("Vui lòng nhập họ và tên.");
      return;
    }
    if (!EMAIL_OK.test(values.email.trim())) {
      setError("Vui lòng nhập email hợp lệ.");
      return;
    }
    if (values.password.length < 8 || values.password.length > 72) {
      setError("Mật khẩu phải từ 8 đến 72 ký tự.");
      return;
    }
    setSubmitting(true);
    try {
      await register(values);
      setValues({ fullName: "", email: "", phone: "", password: "" }); // Next giữ lại form ở dạng ẩn, không để sót mật khẩu
      router.replace("/login?registered=1");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-4xl font-extrabold">Tạo tài khoản</h1>
      <p className="mt-1 text-cocoa/75">Vài thông tin thôi, rồi mình làm quen với bé của bạn nha.</p>

      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {error && (
          <p role="alert" className="rounded-2xl border-2 border-alert bg-alert/10 px-4 py-3 text-sm font-bold text-alert">
            {error}
          </p>
        )}
        <Field label="Họ và tên" name="fullName" autoComplete="name" maxLength={255} value={values.fullName} onChange={set("fullName")} />
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={255} value={values.email} onChange={set("email")} />
        <Field label="Số điện thoại (không bắt buộc)" name="phone" type="tel" autoComplete="tel" maxLength={20} value={values.phone} onChange={set("phone")} />
        <PasswordField autoComplete="new-password" hint="Ít nhất 8 ký tự." value={values.password} onChange={set("password")} />
        <SubmitButton type="submit" disabled={submitting}>
          {submitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm">
        Có tài khoản rồi?{" "}
        <Link href="/login" className="font-extrabold underline underline-offset-4">
          Đăng nhập
        </Link>
      </p>
    </>
  );
}
