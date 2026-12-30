import apiClient from "./apiClient.js";

export function normalizeCategory(raw) {
  if (!raw) return null;
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    iconUrl: raw.iconUrl ?? null,
    description: raw.description ?? "",
    displayOrder: raw.displayOrder ?? 0,
    isActive: raw.isActive !== false,
  };
}

export function normalizePet(raw) {
  if (!raw) return null;
  return {
    id: raw.id,
    ownerId: raw.ownerId,
    animal: raw.animalCategoryId,
    animalCategoryId: raw.animalCategoryId,
    animalName: raw.animalCategoryName ?? "",
    name: raw.name ?? "",
    breed: raw.breed ?? "",
    gender: raw.gender ? raw.gender.toLowerCase() : "",
    isNeutered: raw.isNeutered ?? null,
    birthDate: raw.birthDate ?? "",
    weightKg: raw.weightKg != null ? Number(raw.weightKg) : "",
    vaccinated: raw.vaccinationStatus === "UP_TO_DATE",
    vaccinationStatus: raw.vaccinationStatus ?? "UNKNOWN",
    notes: raw.medicalNotes ?? "",
    photo: raw.avatarUrl ?? "",
    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,
  };
}

export function toPetPayload(data) {
  return {
    animalCategoryId: data.animalCategoryId || data.animal,
    name: data.name.trim(),
    breed: data.breed?.trim() || null,
    gender: data.gender ? data.gender.toUpperCase() : null,
    isNeutered: data.isNeutered ?? null,
    birthDate: data.birthDate || null,
    weightKg: Number(data.weightKg),
    vaccinationStatus: data.vaccinationStatus || (data.vaccinated ? "UP_TO_DATE" : "NOT_VACCINATED"),
    medicalNotes: data.notes?.trim() || null,
    // Chỉ gửi URL thật, tránh đẩy base64 quá dài vào cột VARCHAR(500)
    avatarUrl: data.photo && !data.photo.startsWith("data:") ? data.photo : null,
  };
}

export async function getAnimalCategories() {
  const list = await apiClient.get("/api/identity/animal-categories");
  return Array.isArray(list) ? list.map(normalizeCategory) : [];
}

export async function getMyPets() {
  const list = await apiClient.get("/api/identity/pets/my");
  return Array.isArray(list) ? list.map(normalizePet) : [];
}

export async function createPet(data) {
  const created = await apiClient.post("/api/identity/pets", toPetPayload(data));
  return normalizePet(created);
}

export async function updatePet(petId, data) {
  const updated = await apiClient.put(`/api/identity/pets/${petId}`, toPetPayload(data));
  return normalizePet(updated);
}

export async function deletePet(petId) {
  await apiClient.delete(`/api/identity/pets/${petId}`);
}
