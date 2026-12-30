"use client";

import { useCallback, useEffect, useState } from "react";

// API công khai, chỉ đọc: https://provinces.open-api.vn/api/v2/redoc
// Dùng fetch thường, không qua apiClient, để không gửi token đăng nhập ra ngoài.
const API = "https://provinces.open-api.vn/api/v2";
const cache = new Map(); // đường dẫn -> Promise, mỗi danh sách chỉ tải một lần

function load(path) {
  if (!cache.has(path)) {
    const request = fetch(API + path, { signal: AbortSignal.timeout(15000) }).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    });
    request.catch(() => cache.delete(path)); // lỗi thì lần sau tải lại
    cache.set(path, request);
  }
  return cache.get(path);
}

const byName = (a, b) => a.name.localeCompare(b.name, "vi");

// Danh sách tỉnh/thành và phường/xã của tỉnh đang chọn (theo tên)
export function useDivisions(province) {
  const [provinces, setProvinces] = useState(null);
  const [wards, setWards] = useState({ code: null, list: [] });
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const code = provinces?.find((p) => p.name === province)?.code;

  useEffect(() => {
    let active = true;
    load("/p/").then(
      (list) => active && setProvinces([...list].sort(byName)),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(() => {
    if (!code) return;
    let active = true;
    load(`/w/?province=${code}`).then(
      (list) => active && setWards({ code, list: [...list].sort(byName) }),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [code, attempt]);

  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  return {
    provinces: provinces ?? [],
    wards: code && wards.code === code ? wards.list : [],
    provincesReady: Boolean(provinces),
    wardsReady: Boolean(code) && wards.code === code,
    failed,
    retry,
  };
}
