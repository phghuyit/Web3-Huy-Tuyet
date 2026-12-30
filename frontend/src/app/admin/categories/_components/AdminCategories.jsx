"use client";

import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { slugify } from "../../_components/format";
import { Button, Card, Dialog, Empty, Field, PageHeader, Status, Table, Tabs } from "../../_components/ui";

const ACTIVE = { true: ["Đang dùng", "green"], false: ["Đang ẩn", "gray"] };
const KINDS = {
  animal: { label: "Loài thú cưng", add: "Thêm loài", empty: "Chưa có loài thú cưng" },
  news: { label: "Chuyên mục tin", add: "Thêm chuyên mục", empty: "Chưa có chuyên mục tin" },
};

function Editor({ kind, item, list, onSave, onClose }) {
  const [form, setForm] = useState({ name: "", description: "", iconUrl: "", displayOrder: list.length + 1, isActive: true, ...item });
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const save = async () => {
    const name = form.name.trim();
    const slug = item.slug ?? slugify(name); // sửa tên không đổi slug để các link cũ vẫn chạy
    if (!slug) return setError("Hãy nhập tên.");
    if (list.some((c) => c.slug === slug && c.id !== item.id)) return setError("Tên này đã có trong danh sách.");
    try {
      await onSave({
        ...form,
        id: kind === "animal" ? item.id : (item.id ?? crypto.randomUUID()),
        name,
        slug,
        displayOrder: Number(form.displayOrder) || 0,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <Dialog title={item.id ? `Sửa ${item.name}` : KINDS[kind].add} onClose={onClose} footer={<><Button onClick={onClose}>Quay lại</Button><Button kind="primary" onClick={save}>Lưu</Button></>}>
      <div className="space-y-4">
        <Field label="Tên" maxLength={100} value={form.name} error={error} onChange={(e) => { set("name")(e); setError(""); }} />
        <Field as="textarea" rows={3} label="Mô tả" value={form.description ?? ""} onChange={set("description")} />
        {kind === "animal" && <Field type="url" label="Đường dẫn biểu tượng" maxLength={500} placeholder="https://" value={form.iconUrl ?? ""} onChange={set("iconUrl")} />}
        <Field type="number" min={0} label="Thứ tự hiển thị" value={form.displayOrder} onChange={set("displayOrder")} />
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
          <input type="checkbox" checked={form.isActive} onChange={set("isActive")} className="size-4.5 accent-admin-accent" />
          Hiển thị cho người dùng
        </label>
      </div>
    </Dialog>
  );
}

export default function AdminCategories() {
  const { animalCategories, newsCategories, saveAnimalCategory, saveNewsCategory } = useAdmin();
  const [kind, setKind] = useState("animal");
  const [editing, setEditing] = useState(null);
  const list = kind === "animal" ? animalCategories : newsCategories;
  return (
    <>
      <PageHeader title="Danh mục" note="Loài thú cưng dùng cho hồ sơ bé và dịch vụ, chuyên mục dùng cho tin tức">
        <Button kind="primary" icon="plus" onClick={() => setEditing({})}>{KINDS[kind].add}</Button>
      </PageHeader>
      <Tabs label="Loại danh mục" value={kind} onChange={setKind} tabs={Object.entries(KINDS).map(([id, { label }]) => ({ id, label }))} />
      <Card>
        <Table
          key={kind}
          caption={KINDS[kind].label}
          rows={[...list].sort((a, b) => a.displayOrder - b.displayOrder)}
          onSelect={setEditing}
          empty={<Empty icon="tag" title={KINDS[kind].empty} />}
          columns={[
            { label: "Tên", cell: (c) => <strong className="font-semibold">{c.name}</strong> },
            { label: "Mô tả", cell: (c) => <span className="block max-w-md whitespace-normal">{c.description || "–"}</span> },
            { label: "Thứ tự", right: true, cell: (c) => c.displayOrder },
            { label: "Trạng thái", cell: (c) => <Status map={ACTIVE} value={String(c.isActive)} /> },
          ]}
        />
      </Card>
      {editing && <Editor kind={kind} item={editing} list={list} onSave={kind === "animal" ? saveAnimalCategory : saveNewsCategory} onClose={() => setEditing(null)} />}
    </>
  );
}
