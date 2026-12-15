"use client";

import React, { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Flame, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { BRANDS, CATEGORIES, PRODUCTS } from "@/data/products";
import { ProductCategory, SortOption } from "@/types/store";
import { ProductCard } from "@/components/ProductCard";

const MAX_CATALOG_PRICE = 3000;

/** Pre-compute a full-text search string for every product once at module load. */
function buildHaystack(p: (typeof PRODUCTS)[number]): string {
  return [
    p.name,
    p.tagline,
    p.description,
    p.brand,
    p.category,
    p.sku,
    p.badge ?? "",
    ...(p.specs?.map((s) => `${s.label} ${s.value}`) ?? []),
    ...(p.highlights ?? []),
    ...p.variants.map((v) => v.name),
  ]
    .join(" ")
    .toLowerCase();
}
const HAYSTACKS = new Map(PRODUCTS.map((p) => [p.id, buildHaystack(p)]));


export function CatalogBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const query = searchParams.get("q") ?? "";
  const activeCategory = (searchParams.get("category") ?? "All") as
    | "All"
    | ProductCategory;
  const activeBrands = useMemo(() => {
    const raw = searchParams.get("brands");
    return raw ? raw.split(",").filter(Boolean) : [];
  }, [searchParams]);
  const maxPrice = Number(searchParams.get("maxPrice") ?? MAX_CATALOG_PRICE);
  const inStockOnly = searchParams.get("inStock") === "true";
  const dealsOnly = searchParams.get("deals") === "true";
  const sortBy = (searchParams.get("sort") ?? "featured") as SortOption;

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === "" || val === "All") {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggleBrand = (brand: string) => {
    const next = activeBrands.includes(brand)
      ? activeBrands.filter((b) => b !== brand)
      : [...activeBrands, brand];
    updateParams({ brands: next.length ? next.join(",") : null });
  };

  const resetAllFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: PRODUCTS.length };
    for (const cat of CATEGORIES) {
      counts[cat] = PRODUCTS.filter((p) => p.category === cat).length;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const needle = query.trim().toLowerCase();

    const list = PRODUCTS.filter((product) => {
      if (activeCategory !== "All" && product.category !== activeCategory) {
        return false;
      }
      if (activeBrands.length > 0 && !activeBrands.includes(product.brand)) {
        return false;
      }
      if (product.price > maxPrice) {
        return false;
      }
      if (inStockOnly && !product.variants.some((v) => v.inStock)) {
        return false;
      }
      if (dealsOnly && !product.compareAtPrice) {
        return false;
      }
      if (needle) {
        const haystack = HAYSTACKS.get(product.id) ?? "";
        if (!haystack.includes(needle)) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "rating-desc":
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case "newest":
          return (b.badge === "New" ? 1 : 0) - (a.badge === "New" ? 1 : 0);
        case "featured":
        default:
          return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      }
    });
  }, [activeBrands, activeCategory, dealsOnly, inStockOnly, maxPrice, query, sortBy]);

  const hasActiveFilters =
    Boolean(query) ||
    activeCategory !== "All" ||
    activeBrands.length > 0 ||
    maxPrice < MAX_CATALOG_PRICE ||
    inStockOnly ||
    dealsOnly;

  return (
    <div className="space-y-8">
      {/* Category Pills */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter by product category"
      >
        {(["All", ...CATEGORIES] as const).map((cat) => {
          const selected = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => updateParams({ category: cat })}
              aria-pressed={selected}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                selected
                  ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              <span>{cat}</span>
              <span
                className={`font-mono text-xs ${
                  selected
                    ? "text-zinc-300 dark:text-zinc-600"
                    : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                {categoryCounts[cat]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Sort Toolbar */}
      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="relative flex-1">
          <label htmlFor="catalog-search-input" className="sr-only">
            Search products by name, brand, or spec
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            id="catalog-search-input"
            type="search"
            value={query}
            onChange={(e) => updateParams({ q: e.target.value || null })}
            placeholder="Search MacBook, AirPods, Sony, Keychron, 4K..."
            className="h-10 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-9 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-orange-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateParams({ q: null })}
              aria-label="Clear search query"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            aria-expanded={mobileFiltersOpen}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-700 lg:hidden dark:border-zinc-800 dark:text-zinc-300"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="text-sm font-medium text-zinc-600 dark:text-zinc-400"
            >
              Sort
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) =>
                updateParams({
                  sort: e.target.value === "featured" ? null : e.target.value,
                })
              }
              className="h-10 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-sm font-medium text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="newest">Newest Releases</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar Filters + Product Cards */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <aside
          aria-label="Catalog filters"
          className={`${
            mobileFiltersOpen ? "block" : "hidden"
          } space-y-6 rounded-3xl border border-zinc-200 bg-white p-5 lg:block lg:self-start dark:border-zinc-800 dark:bg-zinc-900/80`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Refine Hardware
            </h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:underline dark:text-orange-400"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>

          {/* Hot Deals Toggle */}
          <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <label className="flex cursor-pointer items-center justify-between text-sm font-medium text-zinc-800 dark:text-zinc-200">
              <span className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-orange-600" aria-hidden="true" />
                On Sale / Deals
              </span>
              <input
                type="checkbox"
                checked={dealsOnly}
                onChange={(e) =>
                  updateParams({ deals: e.target.checked ? "true" : null })
                }
                className="h-4 w-4 rounded border-zinc-300 accent-orange-600"
              />
            </label>
          </div>

          {/* Brand Checkboxes */}
          <fieldset className="space-y-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <legend className="text-sm font-semibold text-zinc-950 dark:text-white">
              Brand
            </legend>
            <div className="space-y-2">
              {BRANDS.map((brand) => {
                const checked = activeBrands.includes(brand);
                const brandCount = PRODUCTS.filter((p) => p.brand === brand).length;
                return (
                  <label
                    key={brand}
                    className="flex cursor-pointer items-center justify-between text-sm text-zinc-700 dark:text-zinc-300"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBrand(brand)}
                        className="h-4 w-4 rounded border-zinc-300 accent-orange-600"
                      />
                      <span>{brand}</span>
                    </span>
                    <span className="font-mono text-xs text-zinc-400">
                      {brandCount}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Max Price Slider */}
          <div className="space-y-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <label
                htmlFor="price-range-slider"
                className="text-sm font-semibold text-zinc-950 dark:text-white"
              >
                Max Price
              </label>
              <span className="font-mono text-sm font-semibold text-orange-600 dark:text-orange-400">
                ${maxPrice.toLocaleString()}
              </span>
            </div>
            <input
              id="price-range-slider"
              type="range"
              min={20}
              max={MAX_CATALOG_PRICE}
              step={25}
              value={maxPrice}
              onChange={(e) => {
                const val = Number(e.target.value);
                updateParams({
                  maxPrice: val >= MAX_CATALOG_PRICE ? null : String(val),
                });
              }}
              className="w-full cursor-pointer accent-orange-600"
            />
            <div className="flex justify-between font-mono text-xs text-zinc-400">
              <span>$20</span>
              <span>$3,000+</span>
            </div>
          </div>

          {/* In-Stock Toggle */}
          <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <label className="flex cursor-pointer items-center justify-between text-sm font-medium text-zinc-800 dark:text-zinc-200">
              <span>In-stock variants ready</span>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) =>
                  updateParams({ inStock: e.target.checked ? "true" : null })
                }
                className="h-4 w-4 rounded border-zinc-300 accent-orange-600"
              />
            </label>
          </div>
        </aside>

        {/* Results Grid */}
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
              Showing{" "}
              <span className="font-mono font-semibold text-zinc-950 dark:text-white">
                {filteredProducts.length}
              </span>{" "}
              of {PRODUCTS.length} products
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
              <p className="text-lg font-semibold text-zinc-950 dark:text-white">
                No matching electronics found
              </p>
              <p className="mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                Try clearing one of your brand filters, increasing the price limit, or
                searching with a broader keyword.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white hover:bg-orange-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-orange-500 dark:hover:text-white"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="catalog-card-enter"
                  style={{ animationDelay: `${Math.min(index, 11) * 55}ms` }}
                >
                  <ProductCard
                    key={product.id}
                    product={product}
                    prioritizeImage={index < 3}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
