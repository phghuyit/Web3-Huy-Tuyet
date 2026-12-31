"use client";

import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { ROLE } from "../../_components/labels";
import { Button, Card, ConfirmDialog, Dialog, Empty, Field, PageHeader, TextButton } from "../../_components/ui";

const CORE = Object.keys(ROLE); // vai trò hệ thống, không cho xóa
const toName = (text) => text.trim().toUpperCase().replace(/\s+/g, "_");

function CreateDialog({ title, list, example, onSave, onClose }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const save = async () => {
    const value = toName(name);
    if (!/^[A-Z][A-Z0-9_]*$/.test(value)) return setError("Tên chỉ gồm chữ không dấu, số và dấu gạch dưới, bắt đầu bằng chữ.");
    if (list.some((x) => x.name === value)) return setError("Tên này đã có.");
    try {
      await onSave({ name: value, description: description.trim() });
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <Dialog title={title} onClose={onClose} footer={<><Button onClick={onClose}>Quay lại</Button><Button kind="primary" onClick={save}>Thêm</Button></>}>
      <div className="space-y-4">
        <Field label="Tên" placeholder={example} hint="Tự đổi sang chữ in hoa, không đổi được sau khi tạo." value={name} error={error} onChange={(e) => { setName(e.target.value); setError(""); }} />
        <Field label="Mô tả" maxLength={255} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
    </Dialog>
  );
}

function RoleEditor({ role, onRemove }) {
  const { permissions, saveRole, removePermission } = useAdmin();
  const [picked, setPicked] = useState(role.permissions);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const save = async () => {
    setError("");
    try {
      await saveRole({ ...role, permissions: picked });
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
  };
  const [removing, setRemoving] = useState(null);
  const changed = picked.length !== role.permissions.length || picked.some((name) => !role.permissions.includes(name));
  const toggle = (name) => {
    setSaved(false);
    setPicked((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
  };
  return (
    <Card title={`Quyền của ${ROLE[role.name]?.[0] ?? role.name}`} aside={`${picked.length} trong ${permissions.length} quyền`}>
      {role.description && <p className="mb-3 text-admin-mute">{role.description}</p>}
      {permissions.length === 0 ? (
        <Empty icon="lock" title="Chưa có quyền nào">Thêm quyền trước, sau đó gán cho vai trò.</Empty>
      ) : (
        <ul className="divide-y divide-admin-line">
          {permissions.map((p) => (
            <li key={p.name} className="flex items-center gap-3">
              <label className="flex min-h-13 flex-1 cursor-pointer items-center gap-3 py-2">
                <input type="checkbox" checked={picked.includes(p.name)} onChange={() => toggle(p.name)} className="size-4.5 shrink-0 accent-admin-accent" />
                <span className="min-w-0"><span className="block font-semibold break-words">{p.name}</span>{p.description && <span className="block text-[13px] text-admin-mute">{p.description}</span>}</span>
              </label>
              <TextButton aria-label={`Xóa quyền ${p.name}`} onClick={() => setRemoving(p.name)}>Xóa</TextButton>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-admin-line pt-4">
        <Button kind="primary" disabled={!changed} onClick={save}>Lưu quyền</Button>
        {!CORE.includes(role.name) && <Button kind="danger" onClick={onRemove}>Xóa vai trò</Button>}
        <span role="status" className="text-[13px] text-admin-mute">{error ? `Chưa lưu được: ${error}` : changed ? "Có thay đổi chưa lưu." : saved ? "Đã lưu quyền." : ""}</span>
      </div>
      {removing && (
        <ConfirmDialog title="Xóa quyền" action="Xóa quyền" kind="danger" onClose={() => setRemoving(null)} onConfirm={async () => { await removePermission(removing); setPicked((prev) => prev.filter((x) => x !== removing)); }}>
          Quyền <strong className="font-semibold">{removing}</strong> sẽ bị gỡ khỏi mọi vai trò.
        </ConfirmDialog>
      )}
    </Card>
  );
}

export default function AdminRoles() {
  const { roles, permissions, saveRole, removeRole, savePermission } = useAdmin();
  const [picked, setPicked] = useState(null);
  const [dialog, setDialog] = useState(null);
  const current = roles.find((r) => r.name === picked) ?? roles[0];
  return (
    <>
      <PageHeader title="Phân quyền" note="Mỗi vai trò gồm một nhóm quyền">
        <Button icon="plus" onClick={() => setDialog("permission")}>Thêm quyền</Button>
        <Button kind="primary" icon="plus" onClick={() => setDialog("role")}>Thêm vai trò</Button>
      </PageHeader>
      {!current ? (
        <Card><Empty icon="lock" title="Chưa có vai trò nào" /></Card>
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-[1fr_2fr]">
          <Card title="Vai trò">
            <ul className="space-y-1">
              {roles.map((role) => (
                <li key={role.name}>
                  <button type="button" aria-pressed={role.name === current.name} onClick={() => setPicked(role.name)} className={`w-full cursor-pointer rounded-lg px-3 py-2.5 text-left ${role.name === current.name ? "bg-admin-sel" : "hover:bg-admin-bg"}`}>
                    <span className="block font-semibold">{ROLE[role.name]?.[0] ?? role.name}</span>
                    <span className="block text-[13px] text-admin-mute">{role.permissions.length} quyền</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <RoleEditor key={current.name} role={current} onRemove={() => setDialog("remove")} />
        </div>
      )}
      {dialog === "role" && <CreateDialog title="Thêm vai trò" example="SUPPORT" list={roles} onClose={() => setDialog(null)} onSave={async (item) => { await saveRole({ ...item, permissions: [] }, { isNew: true }); setPicked(item.name); }} />}
      {dialog === "permission" && <CreateDialog title="Thêm quyền" example="KYC_REVIEW" list={permissions} onClose={() => setDialog(null)} onSave={savePermission} />}
      {dialog === "remove" && (
        <ConfirmDialog title="Xóa vai trò" action="Xóa vai trò" kind="danger" onClose={() => setDialog(null)} onConfirm={async () => { await removeRole(current.name); setPicked(null); }}>
          Người dùng đang có vai trò <strong className="font-semibold">{current.name}</strong> sẽ mất các quyền đi kèm.
        </ConfirmDialog>
      )}
    </>
  );
}
