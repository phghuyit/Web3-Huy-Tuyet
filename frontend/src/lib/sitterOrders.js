"use client";

import { useCallback, useEffect, useState } from "react";
import * as bookingApi from "@/lib/api/bookingApi";
import { useSession } from "@/lib/session";

export function useSitterOrders() {
  const { user, ready: sessionReady } = useSession();
  const [status, setStatus] = useState("loading");
  const [orders, setOrders] = useState([]);

  const reload = useCallback(async () => {
    if (!user?.id) {
      setOrders([]);
      setStatus("ready");
      return;
    }
    setStatus("loading");
    try {
      const list = await bookingApi.getSitterBookings();
      setOrders(list);
      setStatus("ready");
    } catch {
      setOrders([]);
      setStatus("error");
    }
  }, [user?.id]);

  useEffect(() => {
    if (!sessionReady) return;
    reload();
  }, [sessionReady, reload]);

  const answered = orders.filter((o) => o.status !== "PENDING_SITTER" && o.status !== "EXPIRED").length;
  const responseRate = orders.length > 0 ? Math.round((answered / orders.length) * 100) : 100;

  return { status, data: { orders, responseRate }, reload };
}
