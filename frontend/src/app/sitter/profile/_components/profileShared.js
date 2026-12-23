export const GENDERS = { FEMALE: "Nữ", MALE: "Nam", OTHER: "Khác" };
export const ANIMAL_OPTIONS = [
  { id: "dog", label: "Chó" },
  { id: "cat", label: "Mèo" },
  { id: "small", label: "Thú nhỏ (thỏ, hamster…)" },
];
export const SERVICE_AREAS = ["Quận 1", "Quận 3", "Quận 5", "Quận 7", "Quận 10", "Bình Thạnh", "Phú Nhuận", "Gò Vấp", "Tân Bình", "Thủ Đức"];

// 1998-04-12 -> 12/04/1998
export const fmtBirthday = (value) => (value ? value.split("-").reverse().join("/") : "Chưa cập nhật");

// Tuổi tính từ ngày sinh
export const ageOf = (value) => {
  const birth = new Date(value);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age -= 1;
  return age;
};
