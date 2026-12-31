"use client";

import Link from "next/link";
import { useState } from "react";
import { hasAdminRole, useSession } from "@/lib/session";
import { Button, Field } from "./ui";

export default function AdminLoginForm() {
  const { login, logout } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) return setError("Hãy nhập email và mật khẩu.");
    setBusy(true);
    setError("");
    try {
      const profile = await login({ email, password });
      if (hasAdminRole(profile)) return;
      logout();
      setError("Tài khoản này không có quyền quản trị.");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-admin-side px-4 py-10">
      <div className="w-full max-w-sm rounded-xl bg-white p-7">
        <p className="font-semibold text-admin-accent">PawMew Quản trị</p>
        <h1 className="mt-1 text-2xl font-bold">Đăng nhập</h1>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          {error && <p role="alert" className="rounded-lg bg-[#fce4e2] px-3.5 py-3 text-[#8c2019]">{error}</p>}
          <Field label="Email" type="email" autoComplete="username" maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field label="Mật khẩu" type="password" autoComplete="current-password" maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" kind="primary" disabled={busy} className="w-full">{busy ? "Đang đăng nhập..." : "Đăng nhập"}</Button>
        </form>
        <Link href="/" className="mt-5 grid min-h-11 place-items-center font-semibold text-admin-mute hover:underline">Về trang PawMew</Link>
      </div>
    </main>
  );
}
