import apiClient from "./apiClient.js";
import { normalizeCategory } from "./petApi.js";

export function normalizeAdminUser(raw) {
  if (!raw) return null;
  return {
    id: raw.id,
    email: raw.email,
    fullName: raw.fullName,
    avatarUrl: raw.avatarUrl ?? null,
    phone: raw.phone ?? "",
    roles: Array.isArray(raw.roles) ? raw.roles.map((r) => (typeof r === "string" ? r : r.name)) : [],
    status: raw.status ?? "ACTIVE",
    createdAt: raw.createdAt ?? null,
  };
}

export function normalizeRole(raw) {
  if (!raw) return null;
  return {
    name: raw.name,
    description: raw.description ?? "",
    permissions: Array.isArray(raw.permissions) ? raw.permissions.map((p) => (typeof p === "string" ? p : p.name)) : [],
  };
}

export function normalizePermission(raw) {
  if (!raw) return null;
  return {
    name: raw.name,
    description: raw.description ?? "",
  };
}

function toCategoryPayload(data) {
  return {
    name: data.name.trim(),
    slug: data.slug,
    iconUrl: data.iconUrl?.trim() || null,
    description: data.description?.trim() || null,
    displayOrder: Number(data.displayOrder) || 0,
    isActive: Boolean(data.isActive),
  };
}

export async function getAdminUsers() {
  const list = await apiClient.get("/api/identity/admin/users");
  return Array.isArray(list) ? list.map(normalizeAdminUser) : [];
}

export async function updateAdminUserStatus(userId, status) {
  const res = await apiClient.patch(`/api/identity/admin/users/${encodeURIComponent(userId)}/status`, { status });
  return normalizeAdminUser(res);
}

export async function getRoles() {
  const list = await apiClient.get("/api/identity/roles");
  return Array.isArray(list) ? list.map(normalizeRole) : [];
}

export async function createRole({ name, description, permissions = [] }) {
  const res = await apiClient.post("/api/identity/roles", { name, description, permissions });
  return normalizeRole(res);
}

export async function updateRole(name, { description, permissions = [] }) {
  const res = await apiClient.put(`/api/identity/roles/${encodeURIComponent(name)}`, { name, description, permissions });
  return normalizeRole(res);
}

export async function deleteRole(name) {
  return apiClient.delete(`/api/identity/roles/${encodeURIComponent(name)}`);
}

export async function getPermissions() {
  const list = await apiClient.get("/api/identity/permissions");
  return Array.isArray(list) ? list.map(normalizePermission) : [];
}

export async function createPermission({ name, description }) {
  const res = await apiClient.post("/api/identity/permissions", { name, description });
  return normalizePermission(res);
}

export async function deletePermission(name) {
  return apiClient.delete(`/api/identity/permissions/${encodeURIComponent(name)}`);
}

export async function getAllAnimalCategories() {
  const list = await apiClient.get("/api/identity/animal-categories/all");
  return Array.isArray(list) ? list.map(normalizeCategory) : [];
}

export async function createAnimalCategory(data) {
  const res = await apiClient.post("/api/identity/animal-categories", toCategoryPayload(data));
  return normalizeCategory(res);
}

export async function updateAnimalCategory(id, data) {
  const res = await apiClient.put(`/api/identity/animal-categories/${encodeURIComponent(id)}`, toCategoryPayload(data));
  return normalizeCategory(res);
}

export async function deleteAnimalCategory(id) {
  return apiClient.delete(`/api/identity/animal-categories/${encodeURIComponent(id)}`);
}

const asList = (list) => (Array.isArray(list) ? list : []);
const id = encodeURIComponent;

const normalizeSitter = (raw) => ({ ...raw, kycReviewedBy: raw.kycReviewedById ?? null });

export async function getAdminSitters() {
  return asList(await apiClient.get("/api/identity/admin/sitters")).map(normalizeSitter);
}
export const approveSitter = (sitterId) => apiClient.patch(`/api/identity/admin/sitters/${id(sitterId)}/approve`);
export const rejectSitter = (sitterId, reason) => apiClient.patch(`/api/identity/admin/sitters/${id(sitterId)}/reject`, { reason });

export async function getAdminBookings() {
  return asList(await apiClient.get("/api/bookings/admin")).map((raw) => ({ ...raw, details: asList(raw.details) }));
}
export const updateBookingStatus = (bookingId, status, reason) => apiClient.patch(`/api/bookings/admin/${id(bookingId)}/status`, { status, reason });
export const cancelBooking = (bookingId, reason) => apiClient.patch(`/api/bookings/admin/${id(bookingId)}/cancel`, { reason });
export const getCareLogs = async (bookingId) => asList(await apiClient.get(`/api/bookings/${id(bookingId)}/care-logs`));

export const getAdminPayments = async () => asList(await apiClient.get("/api/payment/admin/payments"));
export const settlePayment = (paymentId, settlementType) => apiClient.patch(`/api/payment/admin/payments/${id(paymentId)}/settle`, { settlementType });
export const markPayoutsPaid = (paymentIds, transferRef) => apiClient.patch("/api/payment/admin/payouts/mark-paid", { paymentIds, transferRef });
export const resolveDispute = (paymentId, winner, note) => apiClient.patch(`/api/payment/admin/disputes/${id(paymentId)}/resolve`, { winner, note });

export const getAdminRefunds = async () => asList(await apiClient.get("/api/payment/admin/refunds"));
export const completeRefund = (refundId, { transferRef, method }) => apiClient.patch(`/api/payment/admin/refunds/${id(refundId)}/complete`, { transferRef, method });
export const failRefund = (refundId, failureReason) => apiClient.patch(`/api/payment/admin/refunds/${id(refundId)}/fail`, { failureReason });
export const reopenRefund = (refundId, refundBankInfo) => apiClient.patch(`/api/payment/admin/refunds/${id(refundId)}/reopen`, { refundBankInfo });

export const getAdminNews = async () => asList(await apiClient.get("/api/identity/news/all"));
// Danh sách không kèm nội dung bài, mở ra sửa mới tải
export const getNewsDetail = (newsId) => apiClient.get(`/api/identity/news/id/${id(newsId)}`);
export function saveNews(data) {
  const payload = {
    newsCategoryId: data.newsCategoryId,
    animalCategoryId: data.animalCategoryId || "", // chuỗi rỗng: gỡ loài khỏi bài, null thì backend giữ nguyên
    title: data.title,
    slug: data.slug,
    summary: data.summary?.trim() ?? "",
    thumbnailUrl: data.thumbnailUrl?.trim() ?? "",
    status: data.status,
    isFeatured: Boolean(data.isFeatured),
    contentHtml: data.contentHtml ?? "",
  };
  return data.id ? apiClient.put(`/api/identity/news/${id(data.id)}`, payload) : apiClient.post("/api/identity/news", payload);
}
export const deleteNews = (newsId) => apiClient.delete(`/api/identity/news/${id(newsId)}`);

export const getNewsCategories = async () => asList(await apiClient.get("/api/identity/news-categories/all"));
export function saveNewsCategory({ id: categoryId, name, slug, description, displayOrder, isActive }) {
  const payload = { name, slug, description: description?.trim() ?? "", displayOrder, isActive };
  return categoryId ? apiClient.put(`/api/identity/news-categories/${id(categoryId)}`, payload) : apiClient.post("/api/identity/news-categories", payload);
}

// ---------- Thông báo ----------
// { unreadCount, items: 50 thông báo mới nhất }; trạng thái đã đọc riêng cho từng admin
export const getInbox = () => apiClient.get("/api/notification/admin/inbox");
export const markNotificationRead = (notificationId) => apiClient.patch(`/api/notification/admin/${id(notificationId)}/read`);
export const markAllNotificationsRead = () => apiClient.patch("/api/notification/admin/read-all");
