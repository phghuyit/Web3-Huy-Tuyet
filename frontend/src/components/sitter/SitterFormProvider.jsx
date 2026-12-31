"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Icon from "@/components/ui/Icon";
import AddressSelects from "@/components/ui/AddressSelects";
import Field from "@/components/ui/Field";
import { button } from "@/components/ui/button";
import { createSitterProfile, getMySitterProfile, submitSitterKyc, updateSitterProfile } from "@/lib/api/sitterProfileApi";
import { shrinkImage } from "@/lib/image";
import { useSession } from "@/lib/session";

export const OPEN_FORM_FLAG = "dang-ky-bao-mau";
const Ctx = createContext({ openSitterForm: () => {} });
export const useSitterForm = () => useContext(Ctx);

const area = "w-full rounded-2xl border-2 border-cocoa/20 bg-white px-4 py-3 outline-none transition-colors focus:border-cocoa";
const fileInput = "w-full rounded-2xl border-2 border-dashed border-cocoa/25 bg-cream p-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-lilac file:px-3 file:py-1 file:font-extrabold";

function Group({ title, children }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-1 text-lg font-extrabold">{title}</legend>
      {children}
    </fieldset>
  );
}

const MAX_FACILITY = 5;
const MAX_KYC = 4;

// Chọn ảnh mới thì thay toàn bộ ảnh cũ, không chọn thì giữ ảnh đã gửi lần trước
async function readPhotos(files, saved, max, label) {
  const picked = files.filter((file) => file.size > 0);
  if (!picked.length) return saved;
  if (picked.length > max) throw new Error(`${label}: chọn tối đa ${max} ảnh.`);
  const photos = [];
  for (const file of picked) photos.push(await shrinkImage(file)); // lần lượt từng ảnh để máy yếu không bị đơ
  return photos;
}

const savedNote = (urls) => (urls.length ? `Đã có ${urls.length} ảnh. Chọn ảnh mới nếu muốn thay. ` : "");

// Các trường bám theo bảng sitter_profiles. profile: hồ sơ đã lưu lần trước (bản nháp hoặc bị từ chối), null nếu đăng ký lần đầu
function SitterForm({ profile, onSubmit, onClose }) {
  const [place, setPlace] = useState({ province: profile?.province ?? "", ward: profile?.ward ?? "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const facility = profile?.facilityPhotoUrls ?? [];
  const documents = profile?.kycDocumentUrls ?? [];

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (key) => form.get(key)?.trim() || null;
    setBusy(true);
    setError("");
    try {
      await onSubmit({
        bio: text("bio"),
        certifications: text("certifications"),
        experienceYears: Number(form.get("experienceYears")) || 0,
        ...place,
        addressDetail: text("addressDetail"),
        facilityPhotoUrls: await readPhotos(form.getAll("facilityPhotos"), facility, MAX_FACILITY, "Ảnh không gian lưu trú"),
        kycDocumentUrls: await readPhotos(form.getAll("kycDocuments"), documents, MAX_KYC, "Ảnh CCCD / chứng chỉ"),
        bankName: text("bankName"),
        bankAccountNo: text("bankAccountNo"),
        bankAccountHolder: text("bankAccountHolder"),
        isAcceptingBookings: profile?.isAcceptingBookings ?? true,
      });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-7 pb-2">
      {profile?.kycStatus === "REJECTED" && (
        <p className="rounded-2xl border-2 border-alert/40 bg-alert/5 px-4 py-3">
          <strong className="font-extrabold text-alert">Hồ sơ chưa được duyệt.</strong> Lý do: {profile.kycRejectReason}. Bạn sửa lại rồi gửi lần nữa nha.
        </p>
      )}
      <Group title="Giới thiệu bản thân">
        <label className="block">
          <span className="mb-1.5 block pl-1 text-sm font-extrabold">Tiểu sử</span>
          <textarea name="bio" rows={3} defaultValue={profile?.bio ?? ""} placeholder="Bạn đã chăm thú cưng như thế nào, vì sao bạn yêu chúng?" className={area} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Số năm kinh nghiệm" name="experienceYears" type="number" min={0} defaultValue={profile?.experienceYears ?? 0} />
          <Field label="Chứng chỉ (nếu có)" name="certifications" defaultValue={profile?.certifications ?? ""} placeholder="Chứng chỉ chăm sóc, thú y..." />
        </div>
      </Group>

      <Group title="Địa chỉ nhà bảo mẫu">
        <div className="grid gap-4 sm:grid-cols-2">
          <AddressSelects {...place} onChange={setPlace} required />
        </div>
        <Field label="Số nhà, tên đường" name="addressDetail" maxLength={300} defaultValue={profile?.addressDetail ?? ""} required />
        <label className="block">
          <span className="mb-1.5 block pl-1 text-sm font-extrabold">Ảnh không gian lưu trú (hiển thị công khai)</span>
          <input type="file" name="facilityPhotos" accept="image/*" multiple className={fileInput} />
          <span className="mt-1.5 block pl-1 text-sm text-cocoa/65">{savedNote(facility)}Tối đa {MAX_FACILITY} ảnh.</span>
        </label>
      </Group>

      <Group title="Xác minh danh tính (KYC)">
        <label className="block">
          <span className="mb-1.5 block pl-1 text-sm font-extrabold">Ảnh CCCD / chứng chỉ</span>
          <input type="file" name="kycDocuments" accept="image/*" multiple required={documents.length === 0} className={fileInput} />
          <span className="mt-1.5 block pl-1 text-sm text-cocoa/65">{savedNote(documents)}Tối đa {MAX_KYC} ảnh. Chỉ bạn và Admin xem được.</span>
        </label>
      </Group>

      <Group title="Tài khoản nhận lương">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ngân hàng" name="bankName" maxLength={100} defaultValue={profile?.bankName ?? ""} required />
          <Field label="Số tài khoản" name="bankAccountNo" inputMode="numeric" maxLength={50} defaultValue={profile?.bankAccountNo ?? ""} required />
        </div>
        <Field label="Tên chủ tài khoản" name="bankAccountHolder" maxLength={150} defaultValue={profile?.bankAccountHolder ?? ""} hint="Viết hoa, không dấu." required />
      </Group>

      <div className="sticky bottom-0 -mx-6 -mb-6 flex flex-wrap items-center justify-end gap-3 border-t-2 border-cocoa/10 bg-white px-6 py-4 sm:-mx-8 sm:-mb-8 sm:px-8">
        {error && <p role="alert" className="w-full text-sm font-bold text-alert">{error}</p>}
        <button type="button" onClick={onClose} className={button("white")}>
          Để sau
        </button>
        <button type="submit" disabled={busy} className={button("pink")}>
          {busy ? "Đang gửi..." : profile?.kycStatus === "REJECTED" ? "Gửi lại hồ sơ" : "Gửi hồ sơ"}
        </button>
      </div>
    </form>
  );
}

function PendingNotice({ onClose, justSent }) {
  return (
    <div className="py-6 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-green-500 text-white">
        <Icon name={justSent ? "check" : "clock"} className="size-9" />
      </span>
      <h3 className="mt-4 text-2xl font-extrabold">{justSent ? "Đã gửi hồ sơ!" : "Hồ sơ đang chờ duyệt"}</h3>
      <p className="mx-auto mt-2 max-w-sm text-cocoa/75">Admin sẽ xem hồ sơ của bạn. Bấm lại nút đăng ký bảo mẫu để xem kết quả.</p>
      <button type="button" onClick={onClose} className={`${button("pink")} mt-6`}>
        Đóng
      </button>
    </div>
  );
}

function ApprovedNotice({ onGo }) {
  return (
    <div className="py-6 text-center">
      <p className="text-5xl" aria-hidden="true">🎉</p>
      <h3 className="mt-3 text-2xl font-extrabold">Hồ sơ đã được duyệt!</h3>
      <p className="mx-auto mt-2 max-w-sm text-cocoa/75">Bạn giờ là bảo mẫu của PawMew. Dùng menu ở tên của bạn để chuyển qua lại giữa chế độ Khách và Bảo mẫu.</p>
      <button type="button" onClick={onGo} className={`${button("pink")} mt-6`}>
        Vào khu bảo mẫu
      </button>
    </div>
  );
}

// Phần trong hộp thoại: lấy trạng thái hồ sơ từ backend mỗi lần mở
function Application({ onClose }) {
  const router = useRouter();
  const { isSitter, refreshUser, setMode } = useSession();
  const [profile, setProfile] = useState(undefined); // undefined: đang tải, null: chưa có hồ sơ
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [justSent, setJustSent] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const found = await getMySitterProfile();
      // Vừa được duyệt trong lúc đang đăng nhập: vai trò trên trình duyệt vẫn là cũ
      if (found?.kycStatus === "VERIFIED") await refreshUser();
      if (active) setProfile(found);
    };
    load().catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [attempt, refreshUser]);

  if (error) {
    return (
      <div role="alert" className="py-6 text-center">
        <p className="font-bold text-alert">Chưa tải được hồ sơ. {error}</p>
        <button type="button" onClick={() => { setError(""); setAttempt((n) => n + 1); }} className={`${button("white")} mt-4`}>Thử lại</button>
      </div>
    );
  }
  if (profile === undefined) return <p role="status" className="py-10 text-center text-cocoa/70">Đang tải hồ sơ...</p>;
  if (isSitter) {
    return (
      <ApprovedNotice
        onGo={() => {
          setMode("sitter");
          onClose();
          router.push("/sitter");
        }}
      />
    );
  }
  if (profile?.kycStatus === "PENDING") return <PendingNotice onClose={onClose} justSent={justSent} />;
  return (
    <SitterForm
      profile={profile}
      onClose={onClose}
      onSubmit={async (data) => {
        // Lưu xong mà gửi duyệt bị lỗi thì lần bấm sau sẽ cập nhật bản đã lưu, không tạo trùng
        setProfile(await (profile ? updateSitterProfile(data) : createSitterProfile(data)));
        const sent = await submitSitterKyc();
        setJustSent(true);
        setProfile(sent);
      }}
    />
  );
}

// Đăng nhập xong từ nút "Trở thành bảo mẫu" sẽ quay về trang chủ kèm cờ này -> mở form luôn.
// Tách riêng để việc đọc đường dẫn nằm trong <Suspense>, không chặn dựng sẵn các trang có tham số động.
function OpenFlagWatcher({ ready, user, openSitterForm }) {
  const pathname = usePathname();
  useEffect(() => {
    if (!ready || !user || pathname !== "/") return;
    const params = new URLSearchParams(window.location.search);
    if (params.has(OPEN_FORM_FLAG)) {
      window.history.replaceState(null, "", "/");
      openSitterForm();
    }
  }, [ready, user, pathname, openSitterForm]);
  return null;
}

export default function SitterFormProvider({ children }) {
  const { user, ready } = useSession();
  const [open, setOpen] = useState(false);
  const openSitterForm = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => event.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  const value = useMemo(() => ({ openSitterForm }), [openSitterForm]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <OpenFlagWatcher ready={ready} user={user} openSitterForm={openSitterForm} />
      </Suspense>
      {open && user && (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#2a2338]/40 backdrop-blur-[3px] p-3 sm:p-6" onMouseDown={(event) => event.target === event.currentTarget && close()}>
          <div role="dialog" aria-modal="true" aria-labelledby="sitter-form-title" className="modal-pop flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border-2 border-cocoa bg-white shadow-soft">
            <div className="relative shrink-0 border-b-2 border-cocoa bg-mint px-6 py-5 sm:px-8">
              <button type="button" aria-label="Đóng" onClick={close} className="absolute top-4 right-4 grid size-10 cursor-pointer place-items-center rounded-full border-2 border-cocoa bg-white font-extrabold">
                ✕
              </button>
              <h2 id="sitter-form-title" className="pr-12 text-2xl font-extrabold sm:text-3xl">Đăng ký trở thành bảo mẫu</h2>
              <p className="mt-1 pr-12 text-sm text-cocoa/80">Chào {user.name}! Điền hồ sơ để Admin xét duyệt. Bạn vẫn gửi bé như bình thường trong lúc chờ.</p>
            </div>
            <div className="overflow-y-auto px-6 pt-6 pb-6 sm:px-8 sm:pb-8">
              <Application onClose={close} />
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
