"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Cat, CatFace, Dog, DogFace } from "@/components/art/Mascots";
import { Paw } from "@/components/art/Doodles";
import PetFormModal from "@/components/pets/PetFormModal";
import Icon from "@/components/ui/Icon";
import { EmptyState, PawLoader } from "@/components/ui/States";
import { button } from "@/components/ui/button";
import { ANIMALS } from "@/lib/mock/home";
import { ageLabel, usePets } from "@/lib/pets";
import { useSession } from "@/lib/session";

const TONE = { dog: "bg-peach", cat: "bg-lilac", small: "bg-mint" };
const petKind = (pet) => {
  const text = `${pet?.animalName ?? ""} ${pet?.animal ?? ""}`.toLowerCase();
  if (text.includes("chó") || text.includes("dog")) return "dog";
  if (text.includes("mèo") || text.includes("cat")) return "cat";
  return "small";
};
const animalName = (pet, categories = []) =>
  pet?.animalName ||
  categories.find((item) => item.id === pet?.animal)?.name ||
  ANIMALS.find((item) => item.id === pet?.animal)?.name ||
  pet?.animal ||
  "Thú cưng";

function PetAvatar({ animal, photo }) {
  if (photo)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo} alt="" className="size-16 shrink-0 rounded-full border-2 border-cocoa object-cover" />
    );
  return (
    <span aria-hidden="true" className={`${TONE[animal]} grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-cocoa`}>
      {animal === "dog" ? <DogFace className="w-[75%]" /> : animal === "cat" ? <CatFace className="w-[75%]" /> : <Paw className="size-8" />}
    </span>
  );
}

// Hộp thoại nhỏ hỏi lại trước khi xoá bé
function ConfirmDelete({ pet, onCancel, onConfirm }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="modal-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[#2a2338]/40 backdrop-blur-[3px] p-4" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="del-title" aria-describedby="del-text" className="modal-pop w-full max-w-sm rounded-[28px] border-2 border-cocoa bg-white p-6 text-center shadow-soft">
        <span className="mx-auto grid size-14 place-items-center rounded-full border-2 border-cocoa bg-[#fde4e1]">
          <Icon name="close" className="size-7" />
        </span>
        <h3 id="del-title" className="mt-4 text-2xl font-extrabold">Xoá {pet.name}?</h3>
        <p id="del-text" className="mt-2 text-cocoa/75">Hồ sơ của bé sẽ bị xoá và không thể khôi phục.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" autoFocus onClick={onCancel} className={button("white", "sm")}>Giữ lại</button>
          <button type="button" onClick={onConfirm} className={button("danger", "sm")}>Xoá</button>
        </div>
      </div>
    </div>
  );
}

export default function MyPets() {
  const { user, ready: sessionReady } = useSession();
  const { pets, categories, ready, addPet, updatePet, removePet } = usePets();
  const [editing, setEditing] = useState(null); // null | "new" | pet
  const [confirmId, setConfirmId] = useState(null);
  const [actionError, setActionError] = useState("");
  const confirmPet = pets.find((pet) => pet.id === confirmId);

  const save = async (data) => {
    setActionError("");
    if (editing === "new") await addPet(data);
    else await updatePet(editing.id, data);
    setEditing(null);
  };

  return (
    <section className="mt-8 rounded-[28px] border-2 border-cocoa/15 bg-white p-6 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold">
          Bé của tôi {pets.length > 0 && <span className="text-lg font-bold text-cocoa/60">({pets.length})</span>}
        </h2>
        {user && pets.length > 0 && (
          <button type="button" onClick={() => setEditing("new")} className={button("pink", "sm")}>
            + Thêm bé
          </button>
        )}
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-2xl border-2 border-alert bg-alert/10 px-4 py-2 text-sm font-bold text-alert">
          {actionError}
        </p>
      )}
      {!sessionReady || !ready ? (
        <PawLoader />
      ) : !user ? (
        <EmptyState title="Đăng nhập để quản lý bé" action={<Link href="/login?next=/me" className={button("pink")}>Đăng nhập</Link>}>
          Hồ sơ của bé được lưu theo tài khoản của bạn.
        </EmptyState>
      ) : pets.length === 0 ? (
        <EmptyState
          title="Chưa có bé nào"
          art={<div aria-hidden="true" className="flex items-end"><Dog className="w-24" /><Cat sleepy fur="#dcd0ff" className="w-20" /></div>}
          action={<button type="button" onClick={() => setEditing("new")} className={button("pink")}>Thêm bé đầu tiên</button>}
        >
          Thêm hồ sơ để người chăm biết bé ăn gì, dị ứng gì, đã tiêm phòng chưa. Các bé sẽ hiện sẵn khi bạn đặt lịch.
        </EmptyState>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {pets.map((pet) => (
            <li key={pet.id}>
              <article className="flex h-full flex-col rounded-[24px] border-2 border-cocoa/15 bg-cream p-5">
                <div className="flex items-center gap-4">
                  <PetAvatar animal={petKind(pet)} photo={pet.photo} />
                  <div className="min-w-0">
                    <h3 className="truncate text-xl font-extrabold">{pet.name}</h3>
                    <p className="truncate text-sm text-cocoa/75">
                      {animalName(pet, categories)}
                      {pet.breed && ` · ${pet.breed}`}
                    </p>
                  </div>
                </div>

                <ul className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
                  {pet.gender && <li className="rounded-full bg-white px-3 py-0.5">{pet.gender === "male" ? "Đực" : "Cái"}</li>}
                  {ageLabel(pet.birthDate) && <li className="rounded-full bg-white px-3 py-0.5">{ageLabel(pet.birthDate)}</li>}
                  <li className="rounded-full bg-white px-3 py-0.5">{pet.weightKg} kg</li>
                  <li className={`rounded-full px-3 py-0.5 ${pet.vaccinated ? "bg-mint" : "bg-pink"}`}>{pet.vaccinated ? "Đã tiêm phòng" : "Chưa tiêm phòng"}</li>
                </ul>
                {pet.notes && <p className="mt-3 line-clamp-3 text-sm text-cocoa/80">{pet.notes}</p>}

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <button type="button" onClick={() => setEditing(pet)} className={button("white", "sm")}>Sửa</button>
                  <button type="button" onClick={() => setConfirmId(pet.id)} className={button("danger", "sm")}>Xoá</button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {confirmPet && (
        <ConfirmDelete
          pet={confirmPet}
          onCancel={() => setConfirmId(null)}
          onConfirm={async () => {
            try {
              setActionError("");
              await removePet(confirmPet.id);
            } catch (err) {
              setActionError(err?.message || "Không xóa được hồ sơ bé.");
            } finally {
              setConfirmId(null);
            }
          }}
        />
      )}

      {editing && <PetFormModal pet={editing === "new" ? undefined : editing} onSave={save} onClose={() => setEditing(null)} />}
    </section>
  );
}
