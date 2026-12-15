import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const metadata: Metadata = {
  title: "Electronics Catalog",
  description:
    "Search, filter, and compare headphones, laptops, monitors, wearables, and creator gear.",
};

function CatalogFallback() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="h-80 animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900"
        />
      ))}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
          Hardware Inventory
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
          Electronics Catalog
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Filter by category, brand, price ceiling, or stock status. Filters sync
          automatically with the URL query string.
        </p>
      </div>

      {/* Suspense boundary required by Next.js when reading useSearchParams() */}
      <Suspense fallback={<CatalogFallback />}>
        <CatalogBrowser />
      </Suspense>
    </div>
  );
}
