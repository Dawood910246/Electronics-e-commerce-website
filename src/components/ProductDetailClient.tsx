"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { Product } from "@/types/store";
import { getEffectivePrice } from "@/data/products";
import { useStore } from "@/context/StoreContext";

interface ProductDetailClientProps {
  product: Product;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, isWishlisted, isHydrated } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    () => product.variants.find((v) => v.inStock)?.id ?? product.variants[0].id
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];
  const effectivePrice = getEffectivePrice(product, selectedVariant.id);
  const saved = isHydrated && isWishlisted(product.id);
  const activeImage = product.images[activeImageIndex] ?? product.image;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Gallery + Specs */}
      <div className="space-y-6 lg:col-span-7">
        {/* Main Studio Showcase */}
        <div
          className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 ${
            product.imageStyle === "studio"
              ? "bg-white p-10"
              : "bg-zinc-950"
          }`}
        >
          {product.badge && (
            <span className="absolute top-5 left-5 z-10 rounded-full bg-orange-600 px-3 py-1 font-mono text-xs font-semibold uppercase text-white shadow-sm">
              {product.badge}
            </span>
          )}
          <span className="absolute top-5 right-5 z-10 rounded-full bg-zinc-950/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
            {product.sku}
          </span>

          <Image
            key={activeImage}
            src={activeImage}
            alt={`${product.brand} ${product.name} view ${activeImageIndex + 1}`}
            width={800}
            height={600}
            priority
            className={`animate-gallery-swap h-full w-full ${
              product.imageStyle === "studio"
                ? "max-w-lg object-contain"
                : "object-cover"
            }`}
          />
        </div>

        {/* Multi-angle Thumbnail Strip */}
        {product.images.length > 1 && (
          <div
            className="flex flex-wrap gap-3"
            role="group"
            aria-label="Product gallery views"
          >
            {product.images.map((imgUrl, idx) => {
              const active = idx === activeImageIndex;
              return (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-pressed={active}
                  aria-label={`View image ${idx + 1} of ${product.images.length}`}
                  className={`relative h-20 w-24 overflow-hidden rounded-2xl border-2 transition-all ${
                    product.imageStyle === "studio" ? "bg-white p-2" : "bg-zinc-900"
                  } ${
                    active
                      ? "border-orange-600 shadow-md"
                      : "border-zinc-200 opacity-75 hover:opacity-100 dark:border-zinc-800"
                  }`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    width={120}
                    height={90}
                    className={`h-full w-full ${
                      product.imageStyle === "studio"
                        ? "object-contain"
                        : "object-cover"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Technical Specifications Table */}
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
          <table className="w-full text-left text-sm">
            <caption className="border-b border-zinc-200 px-6 py-4 text-left font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              Hardware Specifications
            </caption>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {product.specs.map((spec) => (
                <tr key={spec.label}>
                  <th
                    scope="row"
                    className="w-1/3 px-6 py-3.5 font-medium text-zinc-600 dark:text-zinc-400"
                  >
                    {spec.label}
                  </th>
                  <td className="px-6 py-3.5 font-mono text-xs font-medium text-zinc-950 sm:text-sm dark:text-white">
                    {spec.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Purchase Configuration Column */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 space-y-6 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                {product.brand} • {product.category}
              </span>
              <span className="flex items-center gap-1 text-sm font-medium">
                <Star
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                {product.rating.toFixed(1)}
                <span className="text-zinc-400">({product.reviewCount})</span>
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              {product.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {product.description}
            </p>
          </div>

          {/* Price & Stock */}
          <div className="flex items-baseline gap-3 border-y border-zinc-100 py-4 dark:border-zinc-800">
            <span className="font-mono text-3xl font-bold text-zinc-950 dark:text-white">
              ${effectivePrice.toLocaleString()}
            </span>
            {product.compareAtPrice && (
              <span className="font-mono text-base text-zinc-400 line-through">
                ${product.compareAtPrice.toLocaleString()}
              </span>
            )}
            <span
              className={`ml-auto rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                selectedVariant.inStock
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "bg-red-500/10 text-red-700 dark:text-red-400"
              }`}
            >
              {selectedVariant.inStock ? `${product.stock} in stock` : "Out of Stock"}
            </span>
          </div>

          {/* Variant / Finish Selector */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-zinc-950 dark:text-white">
              Configuration:{" "}
              <span className="font-normal text-zinc-600 dark:text-zinc-400">
                {selectedVariant.name}
              </span>
            </legend>

            <div className="grid grid-cols-1 gap-2.5">
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariant.id;
                const variantPrice = getEffectivePrice(product, variant.id);
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    aria-pressed={isSelected}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition-all ${
                      isSelected
                        ? "border-orange-600 bg-orange-50/70 text-zinc-950 shadow-2xs dark:border-orange-500 dark:bg-orange-950/30 dark:text-white"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="h-4 w-4 rounded-full border border-zinc-300 dark:border-zinc-700"
                        style={{ backgroundColor: variant.colorHex }}
                      />
                      <span className="font-medium">{variant.name}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold">
                      {variant.inStock ? `$${variantPrice.toLocaleString()}` : "Sold Out"}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Quantity + CTA Buttons */}
          <div className="flex items-center gap-3 pt-1">
            <div className="inline-flex h-12 items-center rounded-full border border-zinc-200 bg-zinc-50 px-1 dark:border-zinc-800 dark:bg-zinc-950">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-8 text-center font-mono text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              disabled={!selectedVariant.inStock}
              onClick={() => addToCart(product.id, selectedVariant.id, quantity)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-orange-500 dark:hover:text-white"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {selectedVariant.inStock ? "Add to Bag" : "Out of Stock"}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-pressed={saved}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                saved
                  ? "border-orange-500 bg-orange-600 text-white"
                  : "border-zinc-200 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-300"
              }`}
            >
              <Heart
                className={`h-5 w-5 ${saved ? "fill-current" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Fulfillment Promises */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-zinc-50 p-3.5 text-xs text-zinc-600 dark:bg-zinc-950 dark:text-zinc-400">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-orange-600" aria-hidden="true" />
              <span>Free Express Shipping</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-orange-600" aria-hidden="true" />
              <span>2-Year Warranty</span>
            </div>
          </div>

          {/* Highlights */}
          <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Key Highlights
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
              {product.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-orange-600"
                    aria-hidden="true"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
