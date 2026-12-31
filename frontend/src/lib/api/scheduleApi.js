import apiClient from "./apiClient.js";

const toLocalIsoDate = (date) => {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export async function getSitterSchedules(sitterId, from, to) {
  const today = new Date();
  // Bảo mẫu mở lịch được tới hết tháng thứ 2 kể từ tháng này, dài nhất khoảng 93 ngày
  const defaultTo = new Date(today.getTime() + 93 * 24 * 60 * 60 * 1000);
  const params = {
    from: from || toLocalIsoDate(today),
    to: to || toLocalIsoDate(defaultTo),
  };
  const list = await apiClient.get(`/api/schedule/${sitterId}`, { params });
  return Array.isArray(list) ? list : [];
}

export async function createSchedule(payload) {
  return apiClient.post("/api/schedule", payload);
}

export async function updateSchedule(scheduleId, payload) {
  return apiClient.put(`/api/schedule/${scheduleId}`, payload);
}

export async function deleteSchedule(scheduleId) {
  return apiClient.delete(`/api/schedule/${scheduleId}`);
}
