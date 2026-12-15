"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Heart, Plus, ShoppingBag, Star } from "lucide-react";
import { Product } from "@/types/store";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
  prioritizeImage?: boolean;
}

export function ProductCard({ product, prioritizeImage = false }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, isHydrated } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const saved = isHydrated && isWishlisted(product.id);

  const defaultVariant =
    product.variants.find((v) => v.inStock) ?? product.variants[0];

  const discountPercent = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
      )
    : null;

  const handleQuickAdd = () => {
    addToCart(product.id, defaultVariant.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const badgeConfig: Record<NonNullable<Product["badge"]>, { label: string; className: string }> = {
    New:          { label: "New",         className: "bg-blue-600 text-white" },
    "Best Seller":{ label: "Top Pick",    className: "bg-orange-500 text-white" },
    "Hot Deal":   { label: "Hot Deal",    className: "bg-rose-500 text-white" },
    Limited:      { label: "Limited",     className: "bg-amber-400 text-zinc-950" },
  };

  const badge = product.badge ? badgeConfig[product.badge] : null;

  return (
    <article className="product-card group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-200/80 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-zinc-900/10 hover:ring-zinc-300 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:ring-zinc-700 dark:hover:shadow-black/50">

      {/* ── Image stage ─────────────────────────────────────────────────────── */}
      <div className={`relative overflow-hidden ${
        product.imageStyle === "studio"
          ? "bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-800 dark:to-zinc-900"
          : "bg-zinc-900"
      }`}>
        {/* Aspect ratio wrapper */}
        <div className="aspect-[4/3]">
          <Link href={`/products/${product.slug}`} className="block h-full w-full" tabIndex={-1}>
            <Image
              src={product.image}
              alt={`${product.brand} ${product.name}`}
              width={600}
              height={450}
              priority={prioritizeImage}
              className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
                product.imageStyle === "studio"
                  ? "object-contain p-6"
                  : "object-cover"
              }`}
            />
          </Link>
        </div>

        {/* Gradient overlay for lifestyle images */}
        {product.imageStyle === "lifestyle" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-zinc-900/60 to-transparent" />
        )}

        {/* Badges — top left */}
        <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {badge && (
            <span className={`inline-flex h-6 items-center rounded-md px-2.5 font-mono text-[10px] font-bold tracking-widest uppercase shadow ${badge.className}`}>
              {badge.label}
            </span>
          )}
          {discountPercent && discountPercent > 0 && (
            <span className="inline-flex h-6 items-center rounded-md bg-emerald-500 px-2.5 font-mono text-[10px] font-bold text-white shadow">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist — top right */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all duration-200 ${
            saved
              ? "bg-orange-500 text-white scale-110"
              : "bg-white/90 text-zinc-500 hover:bg-white hover:text-orange-500 hover:scale-110 dark:bg-zinc-800/90 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-orange-400"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} aria-hidden />
        </button>
      </div>

      {/* ── Info ────────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col p-4">

        {/* Brand + Rating row */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            {product.brand}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
            <span className="text-zinc-700 dark:text-zinc-200">{product.rating.toFixed(1)}</span>
            <span className="text-zinc-400">({product.reviewCount.toLocaleString()})</span>
          </span>
        </div>

        {/* Product name */}
        <h3 className="mt-2 text-[15px] font-bold leading-snug tracking-tight text-zinc-900 dark:text-white">
          <Link
            href={`/products/${product.slug}`}
            className="transition-colors duration-150 hover:text-orange-600 dark:hover:text-orange-400"
          >
            {product.name}
          </Link>
        </h3>

        {/* Tagline */}
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {product.tagline}
        </p>

        {/* Color swatches */}
        {product.variants.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5">
            {product.variants.slice(0, 6).map((v) => (
              <span
                key={v.id}
                title={v.name}
                className="h-3.5 w-3.5 rounded-full ring-1 ring-zinc-300/70 ring-offset-1 dark:ring-zinc-600/70"
                style={{ backgroundColor: v.colorHex }}
              />
            ))}
            {product.variants.length > 6 && (
              <span className="text-[11px] text-zinc-400">+{product.variants.length - 6}</span>
            )}
            <span className="ml-auto text-[11px] text-zinc-400 dark:text-zinc-500">
              {product.variants.length} {product.variants.length === 1 ? "option" : "options"}
            </span>
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Price + Add to cart */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-extrabold tracking-tight text-zinc-950 dark:text-white">
              ${product.price.toLocaleString()}
            </span>
            {product.compareAtPrice && (
              <span className="font-mono text-xs text-zinc-400 line-through">
                ${product.compareAtPrice.toLocaleString()}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!defaultVariant.inStock}
            aria-label={`Add ${product.name} to bag`}
            className={`group/btn inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold tracking-wide transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
              justAdded
                ? "bg-emerald-500 text-white scale-95"
                : "bg-zinc-950 text-white hover:bg-orange-600 active:scale-95 dark:bg-white dark:text-zinc-950 dark:hover:bg-orange-500 dark:hover:text-white"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden />
                Added!
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 transition-transform group-hover/btn:scale-110" aria-hidden />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
