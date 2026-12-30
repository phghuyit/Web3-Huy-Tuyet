"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import * as adminApi from "@/lib/api/adminApi";
import * as seed from "@/lib/mock/admin";
import { createAdminSample } from "@/lib/mock/adminSample";
import { useSession } from "@/lib/session";

// Trạng thái khu quản trị. Các hàm dưới đây mô phỏng đúng thay đổi trạng thái trong tài liệu nghiệp vụ,
// chỉ nằm trong bộ nhớ (tải lại trang là mất). TODO: thay từng hàm bằng lời gọi API tương ứng.
const Ctx = createContext(null);

const INITIAL = {
  users: seed.ADMIN_USERS,
  sitters: seed.ADMIN_SITTER_PROFILES,
  bookings: seed.ADMIN_BOOKINGS,
  payments: seed.ADMIN_PAYMENTS,
  refunds: seed.ADMIN_REFUNDS,
  news: seed.ADMIN_NEWS,
  newsCategories: seed.ADMIN_NEWS_CATEGORIES,
  animalCategories: seed.ADMIN_ANIMAL_CATEGORIES,
  roles: seed.ADMIN_ROLES,
  permissions: seed.ADMIN_PERMISSIONS,
  notifications: seed.ADMIN_NOTIFICATIONS,
};

// Dữ liệu mẫu tính theo giờ hiện tại nên chỉ tạo ở trình duyệt; lúc dựng trang trên server vẫn dùng INITIAL rỗng.
// TODO: khi ráp API thì bỏ sample và useSyncExternalStore bên dưới, dùng useState(INITIAL).
let sample;
const getSample = () => (sample ??= createAdminSample(Date.now()));
const noSubscribe = () => () => {};

const HOUR = 3600e3;
const isoAt = (ms) => new Date(ms).toISOString();
const nowIso = () => new Date().toISOString();
const patch = (list, match, changes) => list.map((item) => (match(item) ? { ...item, ...(typeof changes === "function" ? changes(item) : changes) } : item));

// Phiếu hoàn tiền mới (quan hệ 1-1 với giao dịch gốc)
const newRefund = (payment, amount, reason, payerName) => ({
  id: crypto.randomUUID(),
  bookingId: payment.bookingId,
  bookingCode: payment.bookingCode,
  paymentTransactionId: payment.id,
  payerId: payment.payerId,
  payerName,
  amount,
  reason,
  method: "BANK_TRANSFER",
  status: "PENDING",
  refundBankInfo: null,
  transferRef: null,
  failureReason: null,
  processedByAdminId: null,
  requestedAt: nowIso(),
  completedAt: null,
});

// Mốc thời gian của đơn sau khi Admin đổi trạng thái: thêm mốc còn thiếu, bỏ mốc của các bước sau
function bookingTimes(booking, status) {
  const now = Date.now();
  const at = isoAt(now);
  const start = new Date(booking.serviceStartAt).getTime();
  switch (status) {
    case "PENDING_SITTER":
      return { sitterResponseDeadline: isoAt(Math.min(now + 24 * HOUR, start)), acceptedAt: null, paymentExpiresAt: null, rejectedAt: null, expiredAt: null };
    case "AWAITING_PAYMENT":
      return { acceptedAt: at, paymentExpiresAt: isoAt(Math.min(now + 12 * HOUR, start - 2 * HOUR)), rejectedAt: null, expiredAt: null };
    case "REJECTED":
      return { rejectedAt: at };
    case "CONFIRMED": {
      const confirmedAt = booking.confirmedAt ?? at;
      return { confirmedAt, freeCancelUntil: isoAt(Math.min(start, Math.max(start - 24 * HOUR, new Date(confirmedAt).getTime() + HOUR / 2))), sitterStartAt: null };
    }
    case "IN_PROGRESS":
      return { sitterStartAt: booking.sitterStartAt ?? at, sitterCompletedAt: null };
    case "COMPLETED":
      return { sitterStartAt: booking.sitterStartAt ?? at, sitterCompletedAt: at };
    default:
      return {};
  }
}

// Vào COMPLETED: chia 10% phí sàn, 90% bảo mẫu và giữ 3 ngày. Rời COMPLETED: bỏ quyết toán.
function settlement(payment, status) {
  if (status !== "COMPLETED") return { settlementType: null, settledAt: null, platformFee: 0, sitterEarning: 0, payoutAvailableAt: null, payoutStatus: "NONE" };
  const platformFee = Math.round(payment.amount * 0.1);
  const now = Date.now();
  return { settlementType: "COMPLETED", settledAt: isoAt(now), platformFee, sitterEarning: payment.amount - platformFee, payoutAvailableAt: isoAt(now + 72 * HOUR), payoutStatus: "HOLDING" };
}

export function AdminProvider({ children }) {
  const { user, isAdmin } = useSession();
  const base = useSyncExternalStore(noSubscribe, getSample, () => INITIAL);
  const [edited, setEdited] = useState(null); // null: chưa thao tác gì
  const data = edited ?? base;
  const [queries, setQueries] = useState({}); // ô tìm kiếm của từng trang, để thanh tìm chung mở đúng trang kèm từ khóa
  const adminId = user?.id ?? user?.email ?? "admin";

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    Promise.allSettled([
      adminApi.getAdminUsers(),
      adminApi.getRoles(),
      adminApi.getPermissions(),
      adminApi.getAllAnimalCategories(),
    ]).then(([usersRes, rolesRes, permissionsRes, categoriesRes]) => {
      if (!active) return;
      const loaded = {};
      if (usersRes.status === "fulfilled") loaded.users = usersRes.value;
      if (rolesRes.status === "fulfilled") loaded.roles = rolesRes.value;
      if (permissionsRes.status === "fulfilled") loaded.permissions = permissionsRes.value;
      if (categoriesRes.status === "fulfilled") loaded.animalCategories = categoriesRes.value;
      if (Object.keys(loaded).length > 0) {
        setEdited((prev) => ({ ...(prev ?? getSample()), ...loaded }));
      }
    });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const actions = useMemo(() => {
    const update = (fn) => setEdited((prev) => {
        const current = prev ?? getSample();
        return { ...current, ...fn(current) };
      });
    const save = (key, idKey = "id") => (item) =>
      update((d) => ({ [key]: d[key].some((x) => x[idKey] === item[idKey]) ? patch(d[key], (x) => x[idKey] === item[idKey], item) : [item, ...d[key]] }));
    const remove = (key, idKey = "id") => (id) => update((d) => ({ [key]: d[key].filter((x) => x[idKey] !== id) }));

    return {
      setQuery: (page, value) => setQueries((prev) => ({ ...prev, [page]: value })),

      // KYC: PENDING -> VERIFIED (thêm vai trò PET_SITTER, giữ quyền khách) hoặc REJECTED kèm lý do
      approveSitter: (userId) =>
        update((d) => ({
          sitters: patch(d.sitters, (s) => s.userId === userId, { kycStatus: "VERIFIED", kycReviewedAt: nowIso(), kycReviewedBy: adminId, kycRejectReason: null }),
          users: patch(d.users, (u) => u.id === userId, (u) => ({ roles: [...new Set([...u.roles, "PET_SITTER"])] })),
        })),
      rejectSitter: (userId, reason) =>
        update((d) => ({
          sitters: patch(d.sitters, (s) => s.userId === userId, { kycStatus: "REJECTED", kycReviewedAt: nowIso(), kycReviewedBy: adminId, kycRejectReason: reason }),
        })),

      setUserStatus: async (id, status) => {
        const updated = await adminApi.updateAdminUserStatus(id, status);
        update((d) => ({ users: patch(d.users, (u) => u.id === id, updated) }));
      },

      // Admin sửa trạng thái đơn thay bảo mẫu, luôn lưu lý do. Các bước được phép nằm ở statusOptions (bookingStatus.js)
      changeBookingStatus: (id, status, reason) =>
        update((d) => {
          const booking = d.bookings.find((b) => b.id === id);
          const change = { from: booking.status, to: status, reason, at: nowIso(), by: adminId };
          const settles = status === "COMPLETED" || booking.status === "COMPLETED";
          return {
            bookings: patch(d.bookings, (b) => b.id === id, { ...bookingTimes(booking, status), status, statusChanges: [...(booking.statusChanges ?? []), change] }),
            payments: settles ? patch(d.payments, (p) => p.bookingId === id && p.status === "SUCCESS", (p) => settlement(p, status)) : d.payments,
          };
        }),

      // Admin hủy đơn: khách đã trả tiền thì hoàn 100% và không chi trả cho bảo mẫu
      cancelBooking: (id, reason) =>
        update((d) => {
          const booking = d.bookings.find((b) => b.id === id);
          const payment = d.payments.find((p) => p.bookingId === id && p.status === "SUCCESS");
          const at = nowIso();
          return {
            bookings: patch(d.bookings, (b) => b.id === id, { status: "CANCELLED", cancelledAt: at, cancelledBy: "ADMIN", cancelReason: reason }),
            payments: payment
              ? patch(d.payments, (p) => p.id === payment.id, { settlementType: "ADMIN_CANCEL", settledAt: at, refundAmount: payment.amount, platformFee: 0, sitterEarning: 0, payoutStatus: "CANCELLED" })
              : d.payments,
            refunds: payment ? [newRefund(payment, payment.amount, "CANCELLATION", booking.customerName), ...d.refunds] : d.refunds,
          };
        }),

      // Phân xử khiếu nại: DISPUTED -> CANCELLED + phiếu hoàn (khách thắng) hoặc READY_FOR_PAYOUT (bảo mẫu thắng)
      resolveDispute: (paymentId, winner, note) =>
        update((d) => {
          const payment = d.payments.find((p) => p.id === paymentId);
          if (winner === "SITTER") return { payments: patch(d.payments, (p) => p.id === paymentId, { payoutStatus: "READY_FOR_PAYOUT", disputeNote: note }) };
          const booking = d.bookings.find((b) => b.id === payment.bookingId);
          return {
            payments: patch(d.payments, (p) => p.id === paymentId, { payoutStatus: "CANCELLED", refundAmount: payment.amount, platformFee: 0, sitterEarning: 0, disputeNote: note }),
            refunds: [newRefund(payment, payment.amount, "DISPUTE_REFUND", booking?.customerName), ...d.refunds],
          };
        }),

      // READY_FOR_PAYOUT -> PAID cho các giao dịch được chọn của một bảo mẫu
      markPaid: (paymentIds, transferRef) =>
        update((d) => ({
          payments: patch(d.payments, (p) => paymentIds.includes(p.id) && p.payoutStatus === "READY_FOR_PAYOUT", {
            payoutStatus: "PAID",
            payoutPaidAt: nowIso(),
            payoutTransferRef: transferRef,
            payoutPaidByAdminId: adminId,
          }),
        })),

      completeRefund: (id, { transferRef, method }) =>
        update((d) => ({ refunds: patch(d.refunds, (r) => r.id === id, { status: "COMPLETED", method, transferRef, failureReason: null, processedByAdminId: adminId, completedAt: nowIso() }) })),
      failRefund: (id, failureReason) => update((d) => ({ refunds: patch(d.refunds, (r) => r.id === id, { status: "FAILED", failureReason }) })),
      reopenRefund: (id, refundBankInfo) => update((d) => ({ refunds: patch(d.refunds, (r) => r.id === id, { status: "PENDING", refundBankInfo, failureReason: null }) })),

      saveNews: save("news"),
      removeNews: remove("news"),
      saveNewsCategory: save("newsCategories"),
      saveAnimalCategory: async (item) => {
        const saved = item.id
          ? await adminApi.updateAnimalCategory(item.id, item)
          : await adminApi.createAnimalCategory(item);
        update((d) => ({
          animalCategories: d.animalCategories.some((x) => x.id === saved.id)
            ? patch(d.animalCategories, (x) => x.id === saved.id, saved)
            : [saved, ...d.animalCategories],
        }));
      },

      saveRole: async (item, { isNew = false } = {}) => {
        const saved = isNew
          ? await adminApi.createRole(item)
          : await adminApi.updateRole(item.name, item);
        update((d) => ({
          roles: d.roles.some((x) => x.name === saved.name)
            ? patch(d.roles, (x) => x.name === saved.name, saved)
            : [saved, ...d.roles],
        }));
      },
      removeRole: async (name) => {
        await adminApi.deleteRole(name);
        update((d) => ({ roles: d.roles.filter((x) => x.name !== name) }));
      },
      savePermission: async (item) => {
        const saved = await adminApi.createPermission(item);
        update((d) => ({
          permissions: d.permissions.some((x) => x.name === saved.name)
            ? patch(d.permissions, (x) => x.name === saved.name, saved)
            : [saved, ...d.permissions],
        }));
      },
      // Xóa quyền thì gỡ luôn khỏi mọi vai trò
      removePermission: async (name) => {
        await adminApi.deletePermission(name);
        update((d) => ({
          permissions: d.permissions.filter((p) => p.name !== name),
          roles: d.roles.map((r) => ({ ...r, permissions: r.permissions.filter((p) => p !== name) })),
        }));
      },

      readNotification: (id) => update((d) => ({ notifications: patch(d.notifications, (n) => n.id === id, { isRead: true }) })),
      removeNotification: remove("notifications"), // DB xóa mềm bằng deleted_at
      readNotifications: () => update((d) => ({ notifications: d.notifications.map((n) => ({ ...n, isRead: true })) })),
    };
  }, [adminId]);

  const value = useMemo(() => {
    // Tên người đã xử lý (duyệt hồ sơ, chuyển khoản, hoàn tiền) từ id lưu trong DB
    const adminName = (id) => id && (data.users.find((u) => u.id === id || u.email === id)?.fullName ?? id);
    return { ...data, ...actions, queries, adminName };
  }, [data, actions, queries]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAdmin = () => useContext(Ctx);
