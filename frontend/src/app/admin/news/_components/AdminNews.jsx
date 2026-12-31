"use client";

import { useState } from "react";
import { useAdmin } from "@/lib/admin";
import { getNewsDetail } from "@/lib/api/adminApi";
import { byTime, dateTime, matches, slugify } from "../../_components/format";
import { NEWS_STATUS } from "../../_components/labels";
import { Button, Card, ConfirmDialog, Dialog, Empty, Field, PageHeader, SearchBox, Status, Table, Tabs } from "../../_components/ui";

const TABS = [{ id: "ALL", label: "Tất cả" }, ...Object.entries(NEWS_STATUS).map(([id, [label]]) => ({ id, label }))];
const BLANK = { title: "", slug: "", newsCategoryId: "", animalCategoryId: "", summary: "", thumbnailUrl: "", contentHtml: "", isFeatured: false, status: "DRAFT" };

function Editor({ article, onClose, onRemove }) {
  const { news, newsCategories, animalCategories, saveNews } = useAdmin();
  const [form, setForm] = useState({ ...BLANK, ...article, animalCategoryId: article.animalCategoryId ?? "", contentHtml: article.contentHtml ?? "" });
  const [slugEdited, setSlugEdited] = useState(Boolean(article.id));
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setForm((prev) => ({ ...prev, [key]: value, ...(key === "title" && !slugEdited ? { slug: slugify(value) } : {}) }));
  };

  const [busy, setBusy] = useState(false);
  const save = async (status) => {
    const slug = slugify(form.slug);
    const found = {
      title: !form.title.trim() && "Hãy nhập tiêu đề.",
      slug: !slug ? "Hãy nhập đường dẫn." : news.some((n) => n.slug === slug && n.id !== article.id) && "Đường dẫn này đã dùng cho bài khác.",
      newsCategoryId: !form.newsCategoryId && "Hãy chọn chuyên mục.",
      contentHtml: status === "PUBLISHED" && !form.contentHtml.trim() && "Bài đăng cần có nội dung.",
    };
    if (Object.values(found).some(Boolean)) return setErrors(found);
    setBusy(true);
    try {
      await saveNews({ ...form, id: article.id, title: form.title.trim(), slug, status });
      onClose();
    } catch (err) {
      setErrors({ save: err.message });
      setBusy(false);
    }
  };
  const options = (list, current) => list.filter((c) => c.isActive || c.id === current).map((c) => <option key={c.id} value={c.id}>{c.name}</option>);

  return (
    <Dialog
      wide
      title={article.id ? "Sửa bài viết" : "Viết bài mới"}
      onClose={onClose}
      footer={
        <>
          {article.id && <Button kind="danger" className="mr-auto" onClick={onRemove}>Xóa bài</Button>}
          {form.status === "PUBLISHED" ? (
            <>
              <Button disabled={busy} onClick={() => save("ARCHIVED")}>Chuyển vào lưu trữ</Button>
              <Button kind="primary" disabled={busy} onClick={() => save("PUBLISHED")}>Lưu thay đổi</Button>
            </>
          ) : (
            <>
              <Button disabled={busy} onClick={() => save(form.status)}>{form.status === "ARCHIVED" ? "Lưu thay đổi" : "Lưu nháp"}</Button>
              <Button kind="primary" disabled={busy} onClick={() => save("PUBLISHED")}>Đăng bài</Button>
            </>
          )}
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="sm:col-span-2" label="Tiêu đề" maxLength={255} value={form.title} error={errors.title} onChange={set("title")} />
        <Field className="sm:col-span-2" label="Đường dẫn" maxLength={280} hint="Tự tạo từ tiêu đề, có thể sửa lại." value={form.slug} error={errors.slug} onChange={(e) => { setSlugEdited(true); set("slug")(e); }} />
        <Field as="select" label="Chuyên mục" value={form.newsCategoryId} error={errors.newsCategoryId} hint={newsCategories.length ? undefined : "Chưa có chuyên mục, hãy thêm ở trang Danh mục."} onChange={set("newsCategoryId")}>
          <option value="">Chọn chuyên mục</option>
          {options(newsCategories, form.newsCategoryId)}
        </Field>
        <Field as="select" label="Loài thú cưng" value={form.animalCategoryId} onChange={set("animalCategoryId")}>
          <option value="">Mọi loài</option>
          {options(animalCategories, form.animalCategoryId)}
        </Field>
        <Field className="sm:col-span-2" as="textarea" rows={2} label="Tóm tắt" maxLength={500} value={form.summary ?? ""} onChange={set("summary")} />
        <Field className="sm:col-span-2" type="url" label="Đường dẫn ảnh bìa" maxLength={500} placeholder="https://" value={form.thumbnailUrl ?? ""} onChange={set("thumbnailUrl")} />
        <Field className="sm:col-span-2" as="textarea" rows={10} label="Nội dung (HTML)" value={form.contentHtml} error={errors.contentHtml} onChange={set("contentHtml")} />
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold sm:col-span-2">
          <input type="checkbox" checked={form.isFeatured} onChange={set("isFeatured")} className="size-4.5 accent-admin-accent" />
          Bài nổi bật
        </label>
        {errors.save && <p role="alert" className="text-[#b3261e] sm:col-span-2">Chưa lưu được: {errors.save}</p>}
      </div>
    </Dialog>
  );
}

export default function AdminNews() {
  const { news, newsCategories, removeNews } = useAdmin();
  const [tab, setTab] = useState("ALL");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [openError, setOpenError] = useState("");
  const open = async (article) => {
    setOpenError("");
    try {
      setEditing(await getNewsDetail(article.id));
    } catch (err) {
      setOpenError(`Không mở được bài viết: ${err.message}`);
    }
  };
  const rows = news.filter((n) => (tab === "ALL" || n.status === tab) && matches(query, n.title, n.slug)).sort(byTime("createdAt", -1));

  return (
    <>
      <PageHeader title="Tin tức" note={`${news.length} bài viết`}>
        <SearchBox value={query} onChange={setQuery} placeholder="Tìm tiêu đề" />
        <Button kind="primary" icon="plus" onClick={() => setEditing({})}>Viết bài mới</Button>
      </PageHeader>
      <Tabs label="Trạng thái bài viết" tabs={TABS} value={tab} onChange={setTab} />
      {openError && <p role="alert" className="text-[#b3261e]">{openError}</p>}
      <Card>
        <Table
          key={`${tab}-${query}`}
          caption="Danh sách bài viết"
          rows={rows}
          onSelect={open}
          empty={<Empty icon="edit" title={query ? "Không tìm thấy bài viết phù hợp" : "Chưa có bài viết"} />}
          columns={[
            { label: "Tiêu đề", cell: (n) => <span className="block max-w-md font-semibold whitespace-normal">{n.title}{n.isFeatured && <span className="ml-2 text-xs text-admin-accent">Nổi bật</span>}</span> },
            { label: "Chuyên mục", cell: (n) => newsCategories.find((c) => c.id === n.newsCategoryId)?.name ?? "–" },
            { label: "Đăng lúc", cell: (n) => dateTime(n.publishedAt) },
            { label: "Lượt xem", right: true, cell: (n) => (n.viewCount ?? 0).toLocaleString("vi-VN") },
            { label: "Trạng thái", cell: (n) => <Status map={NEWS_STATUS} value={n.status} /> },
          ]}
        />
      </Card>
      {editing && !removing && <Editor article={editing} onClose={() => setEditing(null)} onRemove={() => setRemoving(editing)} />}
      {removing && (
        <ConfirmDialog title="Xóa bài viết" action="Xóa bài" kind="danger" onClose={() => setRemoving(null)} onConfirm={async () => { await removeNews(removing.id); setEditing(null); }}>
          Bài <strong className="font-semibold">{removing.title}</strong> sẽ biến mất khỏi trang tin tức. Nếu chỉ muốn ẩn bài, hãy chuyển vào lưu trữ.
        </ConfirmDialog>
      )}
    </>
  );
}
