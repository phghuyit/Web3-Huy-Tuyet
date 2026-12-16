"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSession } from "@/lib/session";

// DỮ LIỆU MẪU: bé của từng tài khoản lưu ở localStorage theo email (thực tế là bảng pets, owner_id = người dùng).
// Pet: { id, name, animal: "dog"|"cat"|"small", breed, gender: "male"|"female"|"", birthDate, weightKg, vaccinated, notes }
const KEY = "pawmew-mock-pets";
const Ctx = createContext(null);

const readAll = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};

// Tuổi hiển thị từ ngày sinh: "8 tháng" hoặc "2 tuổi"
export function ageLabel(birthDate) {
  if (!birthDate) return "";
  const born = new Date(`${birthDate}T00:00:00`);
  const now = new Date();
  let months = (now.getFullYear() - born.getFullYear()) * 12 + now.getMonth() - born.getMonth();
  if (now.getDate() < born.getDate()) months -= 1;
  if (months < 0) return "";
  if (months < 12) return `${Math.max(months, 1)} tháng`;
  return `${Math.floor(months / 12)} tuổi`;
}

export function PetsProvider({ children }) {
  const { user } = useSession();
  const owner = (user?.email ?? "").toLowerCase();
  const [all, setAll] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAll(readAll());
    setReady(true);
  }, []);

  const save = useCallback(
    (update) => {
      setAll((prev) => {
        const next = { ...prev, [owner]: update(prev[owner] ?? []) };
        localStorage.setItem(KEY, JSON.stringify(next));
        return next;
      });
    },
    [owner],
  );

  const addPet = useCallback(
    (data) => {
      const pet = { ...data, id: `pet-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
      save((list) => [...list, pet]);
      return pet;
    },
    [save],
  );
  const updatePet = useCallback((id, data) => save((list) => list.map((pet) => (pet.id === id ? { ...pet, ...data } : pet))), [save]);
  const removePet = useCallback((id) => save((list) => list.filter((pet) => pet.id !== id)), [save]);

  const pets = owner ? (all[owner] ?? []) : [];
  const value = useMemo(() => ({ pets, ready, addPet, updatePet, removePet }), [pets, ready, addPet, updatePet, removePet]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const usePets = () => useContext(Ctx);
