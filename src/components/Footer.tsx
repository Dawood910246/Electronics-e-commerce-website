import Link from "next/link";
import { Zap } from "lucide-react";
import { CATEGORIES } from "@/data/products";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-950 dark:text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-600 text-white">
                <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              VOLTLAB
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Curated consumer electronics storefront featuring real flagship
              laptops, spatial audio, 4K displays, mechanical keyboards, and
              creator cameras. Built with Next.js App Router, TypeScript, and
              Tailwind CSS.
            </p>
          </div>

          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Product Types
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/catalog?category=${encodeURIComponent(category)}`}
                    className="text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Storefront
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/catalog"
                  className="text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
                >
                  All Hardware
                </Link>
              </li>
              <li>
                <Link
                  href="/catalog?deals=true"
                  className="text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
                >
                  Weekly Hot Deals
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
                >
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-zinc-200 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center dark:border-zinc-800 dark:text-zinc-400">
          <p>VOLTLAB Electronics • Personal Next.js Learning Project.</p>
          <p className="font-mono">Next.js 16 • React 19 • Tailwind CSS v4</p>
        </div>
      </div>
    </footer>
  );
}
