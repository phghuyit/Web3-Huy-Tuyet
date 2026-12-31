"use client";

import { useCallback, useEffect, useState } from "react";
import { getSitterPricing } from "@/lib/api/sitterPricingApi";
import { useSession } from "@/lib/session";

// Bảng giá của bảo mẫu đang đăng nhập: { status: "loading" | "error" | "ready", data, reload }
export function useSitterPricing() {
  const { user } = useSession();
  const userId = user?.id;
  const [state, setState] = useState({ status: "loading", data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    getSitterPricing(userId).then(
      (data) => active && setState({ status: "ready", data }),
      () => active && setState({ status: "error", data: null }),
    );
    return () => {
      active = false;
    };
  }, [userId, attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading", data: null });
    setAttempt((n) => n + 1);
  }, []);
  return { ...state, reload };
}
