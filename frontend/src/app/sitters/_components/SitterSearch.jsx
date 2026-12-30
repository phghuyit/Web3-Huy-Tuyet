"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import AddressSelects, { SearchSelect } from "@/components/ui/AddressSelects";
import Icon from "@/components/ui/Icon";
import { button } from "@/components/ui/button";
import { PawLoader } from "@/components/ui/States";
import { placeText } from "@/lib/address";
import * as sitterApi from "@/lib/api/sitterApi";
import { formatVnd } from "@/lib/mock/home";
import { SERVICE_LABELS, SERVICE_UNITS } from "@/lib/mock/sitters";
import { usePets } from "@/lib/pets";
import SitterAvatar from "./SitterAvatar";

const cheapest = (list) => list.reduce((min, item) => (item.price < min.price ? item : min));
const PRICE_MIN = 40000;
const PRICE_MAX = 500000; // kéo hết cỡ = không giới hạn
const EMPTY_FILTERS = { province: "", ward: "", animal: "", service: "", maxPrice: "" };
const SERVICE_OPTIONS = Object.entries(SERVICE_LABELS).map(([value, label]) => ({ value, label }));

function readFilters(params) {
  const rawPrice = params.get("maxPrice");
  const priceNum = rawPrice ? Number(rawPrice) : NaN;
  return {
    province: params.get("province") ?? "",
    ward: params.get("ward") ?? "",
    animal: params.get("animal") ?? "",
    service: SERVICE_LABELS[params.get("service")] ? params.get("service") : "",
    maxPrice: Number.isFinite(priceNum) && priceNum >= PRICE_MIN && priceNum < PRICE_MAX ? String(priceNum) : "",
  };
}

export default function SitterSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const paramsKey = params.toString();
  const { categories } = usePets() ?? { categories: [] };

  // URL là nguồn dữ liệu duy nhất: Back từ hồ sơ giữ bộ lọc, vào lại /sitters tự reset sạch
  const filters = useMemo(() => readFilters(new URLSearchParams(paramsKey)), [paramsKey]);
  const [priceDraft, setPriceDraft] = useState(null);
  const priceTimerRef = useRef(null);
  const [state, setState] = useState({ key: "", results: [], error: "", hasLoaded: false });

  useEffect(() => () => clearTimeout(priceTimerRef.current), []);

  const shownMaxPrice = priceDraft && priceDraft.base === paramsKey ? priceDraft.value : filters.maxPrice;

  const syncUrl = (next) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) {
      if (v) qs.set(k, v);
    }
    const query = qs.toString();
    if (query !== paramsKey) {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }
  };

  const updateFilters = (patch) => {
    clearTimeout(priceTimerRef.current);
    setPriceDraft(null);
    syncUrl({ ...filters, ...patch });
  };

  const handleMaxPrice = (val) => {
    setPriceDraft({ base: paramsKey, value: val });
    clearTimeout(priceTimerRef.current);
    priceTimerRef.current = setTimeout(() => {
      syncUrl({ ...filters, maxPrice: val });
    }, 300);
  };

  // Nếu query ?animal= là slug (VD: "dog" / "cho") thì map sang ID thật khi categories đã tải
  const resolvedAnimalId = useMemo(() => {
    if (!filters.animal) return "";
    if (categories.some((c) => c.id === filters.animal)) return filters.animal;
    const match = categories.find((c) => c.slug === filters.animal);
    return match ? match.id : "";
  }, [filters.animal, categories]);

  const queryKey = JSON.stringify({
    province: filters.province,
    ward: filters.ward,
    animalCategoryId: resolvedAnimalId,
    serviceType: filters.service,
    maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
  });

  const loading = state.key !== queryKey;
  const error = state.key === queryKey ? state.error : "";
  const { results, hasLoaded } = state;

  useEffect(() => {
    let active = true;
    const payload = JSON.parse(queryKey);
    sitterApi
      .searchSitters(payload)
      .then((list) => {
        if (active) setState({ key: queryKey, results: list, error: "", hasLoaded: true });
      })
      .catch((err) => {
        if (active) {
          setState({
            key: queryKey,
            results: [],
            error: err?.message || "Không tải được danh sách bảo mẫu.",
            hasLoaded: true,
          });
        }
      });
    return () => {
      active = false;
    };
  }, [queryKey]);

  const reset = () => {
    clearTimeout(priceTimerRef.current);
    setPriceDraft(null);
    syncUrl(EMPTY_FILTERS);
  };

  return (
    <>
      <div className="rounded-[28px] border-2 border-cocoa bg-white p-5 shadow-soft sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AddressSelects any="Tất cả" province={filters.province} ward={filters.ward} onChange={(place) => updateFilters(place)} />
          <SearchSelect
            label="Dịch vụ"
            name="service"
            value={filters.service}
            placeholder="Tất cả"
            options={SERVICE_OPTIONS}
            searchable={false}
            onSelect={(value) => updateFilters({ service: value })}
          />
          <fieldset className="sm:col-span-2">
            <legend className="mb-1.5 pl-1 text-sm font-extrabold">Bé nhà bạn</legend>
            <div className="flex min-h-12 flex-wrap gap-1 rounded-2xl bg-cream p-1">
              {[{ id: "", name: "Tất cả" }, ...categories].map((a) => (
                <label key={a.id} className="flex flex-auto cursor-pointer items-center justify-center rounded-full px-3 py-1.5 text-sm font-extrabold whitespace-nowrap has-checked:bg-lilac has-focus-visible:outline-3 has-focus-visible:outline-cocoa">
                  <input
                    type="radio"
                    name="animal"
                    value={a.id}
                    checked={(resolvedAnimalId || filters.animal) === a.id || (!filters.animal && a.id === "")}
                    onChange={() => updateFilters({ animal: a.id })}
                    className="sr-only"
                  />
                  {a.name}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <div className="mb-1.5 flex items-baseline justify-between pl-1">
              <label htmlFor="max-price" className="text-sm font-extrabold">Giá tối đa</label>
              <output htmlFor="max-price" className="text-sm font-extrabold">{shownMaxPrice ? `Đến ${formatVnd(Number(shownMaxPrice))}` : "Không giới hạn"}</output>
            </div>
            <div className="flex h-12 items-center rounded-2xl border-2 border-cocoa/20 bg-white px-4">
              <input
                id="max-price"
                type="range"
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={10000}
                value={Number(shownMaxPrice) || PRICE_MAX}
                onChange={(event) => handleMaxPrice(Number(event.target.value) >= PRICE_MAX ? "" : event.target.value)}
                className="price-range w-full"
              />
            </div>
            <div className="mt-1 flex justify-between px-1 text-xs text-cocoa/60">
              <span>{formatVnd(PRICE_MIN)}</span>
              <span>{formatVnd(PRICE_MAX)}+</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <p className="font-bold" aria-live="polite">
          {loading ? (hasLoaded ? "Đang cập nhật..." : "Đang tìm bảo mẫu...") : `Có ${results.length} bảo mẫu phù hợp`}
        </p>
        <button type="button" onClick={reset} className={button("danger", "sm")}>Xoá bộ lọc</button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl border-2 border-alert bg-alert/10 px-4 py-3 text-sm font-bold text-alert">
          {error}
        </p>
      )}

      {loading && !hasLoaded ? (
        <PawLoader label="Đang tải danh sách bảo mẫu..." />
      ) : results.length === 0 ? (
        <p className="mt-6 rounded-[28px] border-2 border-dashed border-cocoa/25 p-10 text-center text-cocoa/75">
          Chưa có bảo mẫu nào phù hợp. Thử nới bộ lọc giá hoặc khu vực nhé.
        </p>
      ) : (
        <ul className={`mt-4 grid gap-5 md:grid-cols-2 transition-opacity duration-200 ${loading ? "pointer-events-none opacity-60" : ""}`}>
          {results.map((sitter) => {
            const matched = sitter.services.filter(
              (s) =>
                (!filters.service || s.type === filters.service) &&
                (!resolvedAnimalId || s.animal === resolvedAnimalId) &&
                (!filters.maxPrice || s.price <= Number(filters.maxPrice)),
            );
            const listForMin = matched.length ? matched : sitter.services;
            return (
              <li key={sitter.id}>
                <article className="flex h-full flex-col rounded-[28px] border-2 border-cocoa/15 bg-white p-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-soft">
                  <div className="flex items-start gap-4">
                    <SitterAvatar sitter={sitter} />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-2xl font-extrabold">{sitter.name}</h2>
                      <p className="flex items-center gap-1.5 text-sm text-cocoa/75">
                        <Icon name="pin" className="size-4 shrink-0" />
                        {placeText(sitter.ward, sitter.province)}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm font-bold">
                        <span className="flex items-center gap-1"><Icon name="star" filled className="size-4 text-[#ffb400]" />{sitter.rating} ({sitter.ratingCount})</span>
                        <span>{sitter.experienceYears} năm kinh nghiệm</span>
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border-2 border-cocoa bg-mint px-2.5 py-0.5 text-xs font-extrabold">Đã xác minh</span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-cocoa/80">{sitter.bio}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {[...new Set(listForMin.map((s) => s.type))].map((type) => (
                      <li key={type} className="rounded-full bg-cream px-3 py-1 text-sm font-bold">
                        {SERVICE_LABELS[type]}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                    <p className="font-display text-lg font-extrabold">
                      {listForMin.length > 0
                        ? `Từ ${formatVnd(cheapest(listForMin).price)}/${SERVICE_UNITS[cheapest(listForMin).type]}`
                        : "Chưa có bảng giá"}
                    </p>
                    <Link href={`/sitters/${sitter.id}`} className={button("pink", "sm")}>
                      Xem hồ sơ
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
