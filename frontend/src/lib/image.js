// Cắt vuông giữa ảnh và thu nhỏ còn `size`px (JPEG) để lưu nhẹ trong localStorage
export function toSquareDataUrl(file, size = 320) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad image"));
    };
    img.src = url;
  });
}

// Kiểm tra file ảnh người dùng chọn; trả về câu báo lỗi hoặc ""
export function imageError(file) {
  if (!file.type.startsWith("image/")) return "Hãy chọn một file ảnh (JPG, PNG…).";
  if (file.size > 10 * 1024 * 1024) return "Ảnh quá lớn, hãy chọn ảnh dưới 10MB.";
  return "";
}
