"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import Photo, { initials } from "@/components/ui/Photo";
import { SERVICE_LABELS } from "@/lib/mock/sitters";
import { fmtAgo, fmtDate } from "../../_components/format";
import { btn, ServiceChip } from "../../_components/overview/shared";
import { Stars } from "./RatingSummary";

// Ô viết / sửa phản hồi
function ReplyForm({ initial = "", onSubmit, onCancel }) {
  const [text, setText] = useState(initial);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const value = text.trim();
    if (value.length < 5) return setError("Phản hồi cần ít nhất 5 ký tự.");
    setError("");
    setSaving(true);
    try {
      await onSubmit(value);
    } catch {
      setError("Chưa gửi được phản hồi, thử lại nhé.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 rounded-[20px] bg-cream p-3 sm:p-4">
      <label className="block">
        <span className="mb-1.5 block pl-1 text-sm font-bold">Phản hồi của bạn</span>
        <textarea
          autoFocus
          rows={3}
          maxLength={500}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-invalid={Boolean(error)}
          placeholder="Cảm ơn khách và chia sẻ thêm về buổi chăm sóc…"
          className={`w-full resize-y rounded-2xl border bg-white px-4 py-3 text-sm outline-none focus-visible:border-grape focus-visible:ring-2 focus-visible:ring-grape/25 ${error ? "border-alert" : "border-cocoa/15"}`}
        />
      </label>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className={`pl-1 text-xs ${error ? "font-bold text-alert" : "text-cocoa/70"}`} role={error ? "alert" : undefined}>
          {error || `${text.length}/500 ký tự · Phản hồi hiển thị công khai trên hồ sơ của bạn`}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className={btn("outline")}>Hủy</button>
          <button type="submit" disabled={saving} className={btn("primary")}>
            <Icon name="send" className="size-4" />
            {saving ? "Đang gửi…" : "Gửi phản hồi"}
          </button>
        </div>
      </div>
    </form>
  );
}

// Thẻ một đánh giá: khách, ngày, sao, bé, dịch vụ, nội dung, ảnh, phản hồi của bảo mẫu
export default function ReviewCard({ review, now, onReply, onOpenPhoto }) {
  const [editing, setEditing] = useState(false);

  const submit = async (text) => {
    await onReply(review.id, text);
    setEditing(false);
  };

  return (
    <article aria-labelledby={`review-${review.id}`} className="rounded-[24px] bg-white p-5 shadow-soft sm:p-6">
      <header className="flex flex-wrap items-start gap-3">
        <Photo src={review.reviewerPhoto} alt="" fallbackText={initials(review.reviewerNameSnapshot)} className="size-12 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1">
          <h3 id={`review-${review.id}`} className="font-extrabold">{review.reviewerNameSnapshot}</h3>
          <p className="text-xs font-bold text-cocoa/75">
            <time dateTime={review.createdAt} title={fmtDate(review.createdAt)}>{fmtAgo(review.createdAt, now)}</time> · Đơn {review.bookingId}
          </p>
        </div>
        <Stars rating={review.rating} />
      </header>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-0.5 text-xs font-extrabold">
          <Icon name="paw" className="size-3.5" />
          Bé {review.petName}
        </span>
        <ServiceChip type={review.service} label={SERVICE_LABELS[review.service]} />
      </div>

      <p className="mt-3 leading-relaxed">{review.comment}</p>

      {review.photos.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Ảnh khách gửi kèm">
          {review.photos.map((src, index) => (
            <li key={src}>
              <button type="button" onClick={() => onOpenPhoto(review, index)} className="block cursor-zoom-in overflow-hidden rounded-2xl" aria-label={`Xem ảnh ${index + 1} cỡ lớn`}>
                <Photo src={src} alt="" className="h-24 w-32 rounded-2xl transition-transform duration-300 hover:scale-105" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {review.sitterReply && !editing ? (
        <div className="mt-4 rounded-[20px] bg-lilac/50 p-4">
          <p className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-grape">
              <Icon name="reply" className="size-4" />
              Phản hồi của bạn
            </span>
            <span className="text-xs font-bold text-cocoa/75">{fmtAgo(review.sitterRepliedAt, now)}</span>
          </p>
          <p className="mt-1.5 text-sm leading-relaxed">{review.sitterReply}</p>
          <button type="button" onClick={() => setEditing(true)} className="mt-2 inline-flex cursor-pointer items-center gap-1 text-sm font-extrabold text-grape hover:underline">
            <Icon name="edit" className="size-3.5" />
            Sửa phản hồi
          </button>
        </div>
      ) : editing ? (
        <ReplyForm initial={review.sitterReply ?? ""} onSubmit={submit} onCancel={() => setEditing(false)} />
      ) : (
        <div className="mt-4">
          <button type="button" onClick={() => setEditing(true)} className={btn("soft")}>
            <Icon name="reply" className="size-4" />
            Phản hồi đánh giá
          </button>
        </div>
      )}
    </article>
  );
}
