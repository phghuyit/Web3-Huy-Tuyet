"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as adminApi from "@/lib/api/adminApi";
import { useSession } from "@/lib/session";

// Dữ liệu khu quản trị, lấy từ backend. Sau mỗi thao tác thì tải lại các danh sách bị ảnh hưởng.
const Ctx = createContext(null);

const SOURCES = {
  users: ["người dùng", adminApi.getAdminUsers],
  sitters: ["hồ sơ bảo mẫu", adminApi.getAdminSitters],
  bookings: ["đơn đặt lịch", adminApi.getAdminBookings],
  payments: ["giao dịch", adminApi.getAdminPayments],
  refunds: ["phiếu hoàn tiền", adminApi.getAdminRefunds],
  news: ["tin tức", adminApi.getAdminNews],
  newsCategories: ["chuyên mục tin", adminApi.getNewsCategories],
  animalCategories: ["loài thú cưng", adminApi.getAllAnimalCategories],
  roles: ["vai trò", adminApi.getRoles],
  permissions: ["quyền", adminApi.getPermissions],
};
const ALL = Object.keys(SOURCES);
const EMPTY = Object.fromEntries(ALL.map((key) => [key, []]));

// Một danh sách lỗi không làm hỏng các danh sách còn lại
async function fetchLists(keys) {
  const results = await Promise.allSettled(keys.map((key) => SOURCES[key][1]()));
  const loaded = {};
  const errors = {};
  results.forEach((result, i) => {
    if (result.status === "fulfilled") loaded[keys[i]] = result.value;
    else errors[keys[i]] = result.reason.message;
  });
  return { keys, loaded, errors };
}

// Cách quyết toán của một đơn đã đóng; null là chưa quyết toán được ở đây
export function settlementOf(booking) {
  if (booking.status === "COMPLETED") return "COMPLETED";
  if (booking.status !== "CANCELLED") return null;
  if (booking.cancelledBy === "SITTER") return booking.isLateCancellation ? "SITTER_CANCEL_LATE" : "SITTER_CANCEL";
  // Khách hủy sát giờ chỉ được hoàn một phần, mà backend hiện luôn hoàn 100%
  if (booking.cancelledBy === "CUSTOMER") return booking.isLateCancellation ? null : "CUSTOMER_CANCEL_FREE";
  return "ADMIN_CANCEL";
}

export function AdminProvider({ children }) {
  const { isAdmin } = useSession();
  const [data, setData] = useState(EMPTY);
  const [failed, setFailed] = useState({}); // { tên danh sách: lý do không tải được }
  const [loading, setLoading] = useState(true);
  const [queries, setQueries] = useState({}); // ô tìm kiếm của từng trang, để thanh tìm chung mở đúng trang kèm từ khóa

  const apply = useCallback(({ keys, loaded, errors }) => {
    setData((prev) => ({ ...prev, ...loaded }));
    setFailed((prev) => ({ ...Object.fromEntries(Object.entries(prev).filter(([key]) => !keys.includes(key))), ...errors }));
    setLoading(false);
  }, []);
  const reload = useCallback(async (...keys) => apply(await fetchLists(keys.length ? keys : ALL)), [apply]);

  useEffect(() => {
    if (isAdmin) fetchLists(ALL).then(apply);
  }, [isAdmin, apply]);

  // Lỗi của các hàm dưới đây được ném ra để hộp thoại đang mở hiển thị
  const actions = useMemo(() => {
    const then = (call, ...keys) => async (...args) => {
      const result = await call(...args);
      await reload(...keys);
      return result;
    };
    // Trạng thái đơn và tiền nằm ở hai service: đổi đơn trước, rồi quyết toán. Bước sau lỗi thì bấm lại ở chi tiết đơn.
    const settleAfter = async (change, payment, type) => {
      await change();
      try {
        if (payment && type) await adminApi.settlePayment(payment.id, type);
      } catch (err) {
        throw new Error(`Đã đổi trạng thái đơn nhưng chưa quyết toán được tiền: ${err.message} Mở lại chi tiết đơn để quyết toán.`);
      } finally {
        await reload("bookings", "payments", "refunds");
      }
    };

    return {
      reload,
      setQuery: (page, value) => setQueries((prev) => ({ ...prev, [page]: value })),

      approveSitter: then(adminApi.approveSitter, "sitters", "users"),
      rejectSitter: then(adminApi.rejectSitter, "sitters"),
      setUserStatus: then(adminApi.updateAdminUserStatus, "users"),

      // Các bước được phép nằm ở statusOptions (bookingStatus.js)
      changeBookingStatus: (id, status, reason, payment) =>
        settleAfter(() => adminApi.updateBookingStatus(id, status, reason), payment, status === "COMPLETED" ? "COMPLETED" : null),
      cancelBooking: (id, reason, payment) => settleAfter(() => adminApi.cancelBooking(id, reason), payment, "ADMIN_CANCEL"),
      settlePayment: then(adminApi.settlePayment, "payments", "refunds"),

      resolveDispute: then(adminApi.resolveDispute, "payments", "refunds"),
      markPaid: then(adminApi.markPayoutsPaid, "payments"),
      completeRefund: then(adminApi.completeRefund, "refunds"),
      failRefund: then(adminApi.failRefund, "refunds"),
      reopenRefund: then(adminApi.reopenRefund, "refunds"),

      saveNews: then(adminApi.saveNews, "news"),
      removeNews: then(adminApi.deleteNews, "news"),
      saveNewsCategory: then(adminApi.saveNewsCategory, "newsCategories", "news"),
      saveAnimalCategory: then((item) => (item.id ? adminApi.updateAnimalCategory(item.id, item) : adminApi.createAnimalCategory(item)), "animalCategories"),

      saveRole: then((item, { isNew = false } = {}) => (isNew ? adminApi.createRole(item) : adminApi.updateRole(item.name, item)), "roles"),
      removeRole: then(adminApi.deleteRole, "roles"),
      savePermission: then(adminApi.createPermission, "permissions"),
      removePermission: then(adminApi.deletePermission, "permissions", "roles"),
    };
  }, [reload]);

  const value = useMemo(() => {
    const nameOf = (id) => data.users.find((u) => u.id === id)?.fullName;
    return {
      ...data,
      ...actions,
      loading,
      failed: Object.entries(failed).map(([key, reason]) => ({ label: SOURCES[key][0], reason })),
      queries,
      // Tên người đã xử lý (duyệt hồ sơ, chuyển khoản, hoàn tiền) từ id lưu trong DB
      adminName: (id) => id && (nameOf(id) ?? id),
      userName: nameOf,
    };
  }, [data, actions, loading, failed, queries]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAdmin = () => useContext(Ctx);
