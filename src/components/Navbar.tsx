"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  X,
  Zap,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { href: "/catalog", label: "All Gear" },
  { href: "/catalog?category=Laptops+%26+Tablets", label: "Laptops" },
  { href: "/catalog?category=Audio+%26+Smart+Home", label: "Audio" },
  { href: "/catalog?category=Phones+%26+Wearables", label: "Mobile" },
  { href: "/catalog?category=Peripherals+%26+Displays", label: "Desk" },
  { href: "/catalog?category=Creator+Gear", label: "Creator" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, theme, toggleTheme, openCart, isHydrated } =
    useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/catalog?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/catalog");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white shadow-lg"
      >
        Skip to main content
      </a>

      {/* Top subtle announcement strip */}
      <div className="bg-zinc-950 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-zinc-300 dark:border-b dark:border-zinc-800 dark:bg-zinc-900/90">
        <span className="font-mono text-orange-400">FLAGSHIP HARDWARE</span>
        <span className="mx-2 text-zinc-600">•</span>
        Free express shipping on orders over $150
        <span className="mx-2 hidden text-zinc-600 sm:inline">•</span>
        <span className="hidden sm:inline">2-year hardware coverage</span>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-100 lg:hidden dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-zinc-950 dark:text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm shadow-orange-500/30">
              <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
            </span>
            <span>VOLTLAB</span>
          </Link>
        </div>

        {/* Desktop primary nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = link.href === "/catalog" && pathname === "/catalog";
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Search + Actions */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
            <label htmlFor="navbar-search" className="sr-only">
              Search electronics catalog
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="navbar-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search MacBook, Sony, Keychron..."
              className="h-10 w-52 rounded-full border border-zinc-200 bg-zinc-100/80 pr-4 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 transition-all focus:w-64 focus:border-orange-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-zinc-950"
            />
          </form>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            aria-label={`Saved wishlist items (${isHydrated ? wishlist.length : 0})`}
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            {isHydrated && wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-950 px-1 font-mono text-[10px] font-semibold text-white dark:bg-white dark:text-zinc-950">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-orange-600 active:scale-95 dark:bg-white dark:text-zinc-950 dark:hover:bg-orange-500 dark:hover:text-white"
            aria-label={`Open shopping bag (${isHydrated ? cartCount : 0} items)`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              key={isHydrated ? cartCount : 0}
              className="animate-badge-pop inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1.5 font-mono text-xs font-semibold text-white"
            >
              {isHydrated ? cartCount : 0}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 lg:hidden dark:border-zinc-800 dark:bg-zinc-950">
          <form onSubmit={handleSearchSubmit} className="relative mb-4">
            <label htmlFor="mobile-navbar-search" className="sr-only">
              Search electronics catalog
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="mobile-navbar-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="h-10 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-4 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
            />
          </form>
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
