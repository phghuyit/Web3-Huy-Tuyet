"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { PawLoader } from "@/components/ui/States";
import { replyToReview, useSitterReviews } from "@/lib/api/sitterApi";
import { useSession } from "@/lib/session";
import ImageViewer from "../../_components/ImageViewer";
import { btn } from "../../_components/overview/shared";
import { DataState, EmptyMascot, FilterPills, Notice, PageHeader, SURFACE } from "../../_components/ui";
import RatingSummary from "./RatingSummary";
import ReviewCard from "./ReviewCard";

const FILTERS = [
  { id: "ALL", label: "Tất cả đánh giá", match: () => true },
  { id: "5", label: "5 sao", match: (r) => r.rating === 5 },
  { id: "4", label: "4 sao", match: (r) => r.rating === 4 },
  { id: "LE3", label: "3 sao trở xuống", match: (r) => r.rating <= 3 },
  { id: "UNREPLIED", label: "Chưa phản hồi", match: (r) => !r.sitterReply },
  { id: "REPLIED", label: "Đã phản hồi", match: (r) => Boolean(r.sitterReply) },
];
const PAGE = 5;

export default function SitterReviews() {
  const { user } = useSession();
  const { status, data, reload } = useSitterReviews();
  if (!user) return <PawLoader label="Đang tải đánh giá…" />;
  return (
    <DataState status={status} reload={reload} label="Đang tải đánh giá…">
      <ReviewsBoard summary={data.summary} initial={data.reviews} />
    </DataState>
  );
}

function ReviewsBoard({ summary, initial }) {
  const [reviews, setReviews] = useState(initial);
  const [filter, setFilter] = useState("ALL");
  const [sort, setSort] = useState("NEWEST");
  const [limit, setLimit] = useState(PAGE);
  const [viewer, setViewer] = useState(null); // { images, index }
  const [message, setMessage] = useState("");
  const [now] = useState(() => Date.now());

  const reply = async (id, text) => {
    const saved = await replyToReview(id, text); // TODO (nối backend): PUT /api/reviews/{id}/reply
    setReviews((prev) => prev.map((item) => (item.id === id ? { ...item, ...saved } : item)));
    setMessage("Đã lưu phản hồi. Khách và người xem hồ sơ của bạn sẽ thấy phản hồi này.");
  };

  const active = FILTERS.find((item) => item.id === filter);
  const sorted = [...reviews].sort((a, b) => (sort === "NEWEST" ? 1 : -1) * (new Date(b.createdAt) - new Date(a.createdAt)));
  const matched = sorted.filter(active.match);
  const shown = matched.slice(0, limit);
  const unreplied = reviews.filter((item) => !item.sitterReply).length;

  const pick = (id) => {
    setFilter(id);
    setLimit(PAGE);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        icon="star"
        title="Đánh giá"
        description="Xem những phản hồi từ khách hàng sau mỗi lần chăm sóc thú cưng."
        actions={
          unreplied > 0 && (
            <button type="button" onClick={() => pick("UNREPLIED")} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-grape px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#4b3790]">
              {unreplied} đánh giá chờ bạn phản hồi
            </button>
          )
        }
      />

      {summary.total === 0 ? (
        <div className={SURFACE}>
          <EmptyMascot title="Chưa có đánh giá nào" action={<Link href="/sitter" className={btn("soft")}>Về tổng quan</Link>}>
            Hãy tiếp tục mang đến những trải nghiệm tuyệt vời cho các bé nhé!
          </EmptyMascot>
        </div>
      ) : (
        <>
          <RatingSummary summary={summary} />

          <section aria-labelledby="review-list-title" className="space-y-4">
            <div className="space-y-3 rounded-[24px] bg-white p-4 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="review-list-title" className="text-lg font-bold">
                  Đánh giá gần đây <span className="text-sm font-bold text-cocoa/70">({reviews.length} mới nhất / {summary.total})</span>
                </h2>
                <label className="flex items-center gap-2 text-sm font-bold">
                  <Icon name="sort" className="size-4 text-grape" />
                  <span className="sr-only">Sắp xếp</span>
                  <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-9 cursor-pointer rounded-full bg-cream px-3 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-grape">
                    <option value="NEWEST">Mới nhất</option>
                    <option value="OLDEST">Cũ nhất</option>
                  </select>
                </label>
              </div>
              <FilterPills name="review-filter" label="Lọc đánh giá" value={filter} onChange={pick} options={FILTERS.map((item) => ({ ...item, count: reviews.filter(item.match).length }))} />
            </div>

            <Notice message={message} />

            {shown.length === 0 ? (
              <div className={SURFACE}>
                <EmptyMascot compact title="Không có đánh giá phù hợp" action={<button type="button" onClick={() => pick("ALL")} className={btn("soft")}>Xem tất cả đánh giá</button>}>
                  {filter === "UNREPLIED" ? "Tuyệt! Bạn đã phản hồi hết các đánh giá." : `Chưa có đánh giá nào ở mục "${active.label}".`}
                </EmptyMascot>
              </div>
            ) : (
              <ul className="space-y-4">
                {shown.map((review) => (
                  <li key={review.id}>
                    <ReviewCard
                      review={review}
                      now={now}
                      onReply={reply}
                      onOpenPhoto={(item, index) => setViewer({ index, images: item.photos.map((src) => ({ src: src.replace("w=480&h=360", "w=1400&h=1050"), alt: `Ảnh khách ${item.reviewerNameSnapshot} gửi kèm`, caption: `Bé ${item.petName}` })) })}
                    />
                  </li>
                ))}
              </ul>
            )}

            {matched.length > shown.length && (
              <div className="text-center">
                <button type="button" onClick={() => setLimit((n) => n + PAGE)} className={btn("outline")}>
                  Xem thêm đánh giá ({matched.length - shown.length})
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {viewer && <ImageViewer images={viewer.images} index={viewer.index} onIndex={(index) => setViewer((v) => ({ ...v, index }))} onClose={() => setViewer(null)} />}
    </div>
  );
}
