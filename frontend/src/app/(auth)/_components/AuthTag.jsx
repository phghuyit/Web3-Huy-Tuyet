"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

// Tên đang hiện trên thẻ "Chào sen": form đăng nhập cập nhật khi người dùng nhập email + mật khẩu
const Ctx = createContext({ name: "", setName: () => {} });
export const useAuthTag = () => useContext(Ctx);

export function AuthTagProvider({ children }) {
  const [name, setName] = useState("");
  const value = useMemo(() => ({ name, setName }), [name]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTagName(name) {
  const { setName } = useAuthTag();
  useEffect(() => {
    setName(name);
    return () => setName("");
  }, [name, setName]);
}
