"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as petApi from "@/lib/api/petApi";
import { useSession } from "@/lib/session";

const Ctx = createContext(null);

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
  const { user, ready: sessionReady } = useSession();
  const [pets, setPets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    petApi
      .getAnimalCategories()
      .then((list) => {
        if (active) setCategories(list);
      })
      .catch(() => {
        if (active) setCategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const reloadPets = useCallback(async () => {
    if (!user?.id) {
      setPets([]);
      setReady(true);
      return [];
    }
    try {
      const list = await petApi.getMyPets();
      setPets(list);
      return list;
    } catch {
      setPets([]);
      return [];
    } finally {
      setReady(true);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!sessionReady) return;
    setReady(false);
    reloadPets();
  }, [sessionReady, reloadPets]);

  const addPet = useCallback(async (data) => {
    const created = await petApi.createPet(data);
    setPets((prev) => [...prev, created]);
    return created;
  }, []);

  const updatePet = useCallback(async (id, data) => {
    const updated = await petApi.updatePet(id, data);
    setPets((prev) => prev.map((pet) => (pet.id === id ? updated : pet)));
    return updated;
  }, []);

  const removePet = useCallback(async (id) => {
    await petApi.deletePet(id);
    setPets((prev) => prev.filter((pet) => pet.id !== id));
  }, []);

  const value = useMemo(
    () => ({ pets, categories, ready, reloadPets, addPet, updatePet, removePet }),
    [pets, categories, ready, reloadPets, addPet, updatePet, removePet],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const usePets = () => useContext(Ctx);
