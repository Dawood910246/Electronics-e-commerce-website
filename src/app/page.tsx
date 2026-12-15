import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Flame,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { BRANDS, CATEGORIES, PRODUCTS } from "@/data/products";
import { ProductCategory } from "@/types/store";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";

const CATEGORY_SHOWCASE: Record<
  ProductCategory,
  { subtitle: string; previewImage: string; isStudio: boolean; gradient: string }
> = {
  "Laptops & Tablets": {
    subtitle: "MacBooks, Ultrabooks & Creator Tablets",
    previewImage: "/images/products/macbook-pro-1.webp",
    isStudio: true,
    gradient: "from-blue-600/20 to-indigo-600/20",
  },
  "Audio & Smart Home": {
    subtitle: "ANC Headphones, Earbuds & Speakers",
    previewImage: "/images/products/airpods-max-1.webp",
    isStudio: true,
    gradient: "from-orange-500/20 to-rose-500/20",
  },
  "Phones & Wearables": {
    subtitle: "Flagship Phones, Smartwatches & MagSafe",
    previewImage: "/images/products/iphone-13-pro-1.webp",
    isStudio: true,
    gradient: "from-zinc-600/20 to-zinc-800/20",
  },
  "Peripherals & Displays": {
    subtitle: "4K Monitors, Keyboards & Pro Mice",
    previewImage: "/images/products/keyboard-1.jpg",
    isStudio: false,
    gradient: "from-green-600/20 to-teal-600/20",
  },
  "Creator Gear": {
    subtitle: "Cameras, Studio Mics & Drones",
    previewImage: "/images/products/camera-1.jpg",
    isStudio: false,
    gradient: "from-purple-600/20 to-violet-600/20",
  },
};

const BRAND_ICONS: Record<string, string> = {
  Apple: "🍎", Samsung: "💎", Sony: "🎵", Asus: "⚡",
  Dell: "💻", Keychron: "⌨️", Logitech: "🖱️", Beats: "🎧",
  LG: "📺", DJI: "🚁", Shure: "🎙️",
};

export default function HomePage() {
  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 9);
  const hotDeals = PRODUCTS.filter((p) => p.compareAtPrice).slice(0, 8);
  const newestProducts = PRODUCTS.filter((p) => p.badge === "New").slice(0, 4);
  const topRated = [...PRODUCTS].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, 4);
  const heroMacbook = PRODUCTS[0];
  const heroAirpods = PRODUCTS[1];

  return (
    <div className="pb-24">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-zinc-950">
        {/* Background */}
        <div className="absolute inset-0">
          <Image
            src="/images/products/hero-setup.jpg"
            alt="Premium electronics desk setup"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent" />
          {/* Decorative orbs */}
          <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full bg-orange-600/15 blur-[120px]" />
          <div className="absolute right-0 bottom-0 h-[400px] w-[400px] rounded-full bg-indigo-500/10 blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/5 blur-[80px]" />
        </div>

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
          {/* Left — headline */}
          <div className="animate-fade-up space-y-7 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-semibold text-orange-300 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              <span className="font-mono uppercase tracking-widest">New Arrivals — 2026 Lineup</span>
            </div>

            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl xl:text-6xl">
              Premium tech,{" "}
              <span className="relative">
                <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
                  handpicked
                </span>
              </span>{" "}
              <br className="hidden sm:block" />
              for your setup.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-zinc-400 sm:text-lg">
              Shop flagship laptops from Apple, Dell &amp; Asus. Studio headphones from Sony, Beats &amp; Shure. Pro cameras from DJI &amp; Sony. All in one place.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/catalog"
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-orange-600 px-7 text-sm font-bold text-white shadow-xl shadow-orange-600/30 transition-all duration-200 hover:bg-orange-500 hover:shadow-orange-500/40 hover:gap-3"
              >
                Shop {PRODUCTS.length} Products
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link
                href="/catalog?deals=true"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/8 px-6 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:border-orange-500/50 hover:bg-white/15"
              >
                <Flame className="h-4 w-4 text-orange-400" aria-hidden />
                Hot Deals
              </Link>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-6 border-t border-white/8 pt-6">
              {[
                { label: "Brands", value: `${BRANDS.length} Makers` },
                { label: "Categories", value: `${CATEGORIES.length} Types` },
                { label: "Shipping", value: "Free $150+" },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                    {label}
                  </dt>
                  <dd className="mt-1 font-mono text-lg font-black text-white">{value}</dd>
                </div>
              ))}
            </div>
          </div>

          {/* Right — spotlight product cards */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {[heroMacbook, heroAirpods].map((item, idx) => (
              <Link
                key={item.id}
                href={`/products/${item.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl transition-all duration-300 hover:border-orange-500/40 hover:bg-white/10"
              >
                <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/90 p-2">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={140}
                    height={105}
                    priority={idx === 0}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-orange-400">
                    {item.brand} · {item.category}
                  </p>
                  <h2 className="mt-0.5 truncate text-sm font-bold text-white">{item.name}</h2>
                  <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">{item.tagline}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="font-mono text-sm font-black text-white">
                      ${item.price.toLocaleString()}
                    </span>
                    {item.compareAtPrice && (
                      <span className="font-mono text-xs text-zinc-500 line-through">
                        ${item.compareAtPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-600 transition-all group-hover:translate-x-1 group-hover:text-orange-400" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── BRAND BAR ─────────────────────────────────────────────────────── */}
      <div className="border-b border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-1 py-4">
            {BRANDS.map((brand) => {
              const count = PRODUCTS.filter((p) => p.brand === brand).length;
              return (
                <Link
                  key={brand}
                  href={`/catalog?brands=${encodeURIComponent(brand)}`}
                  className="group flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-700 transition-all duration-200 hover:border-orange-500 hover:bg-orange-600 hover:text-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-orange-500 dark:hover:bg-orange-600 dark:hover:text-white"
                >
                  <span>{BRAND_ICONS[brand] ?? "●"}</span>
                  <span>{brand}</span>
                  <span className="rounded-full bg-zinc-200/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 group-hover:bg-white/20 group-hover:text-white dark:bg-zinc-700 dark:text-zinc-400">
                    {count}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── CATEGORIES ────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                Product Categories
              </p>
              <h2 className="mt-1.5 text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                Browse by Hardware Type
              </h2>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 transition-colors hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
            >
              View all products <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((category, idx) => {
            const meta = CATEGORY_SHOWCASE[category];
            const count = PRODUCTS.filter((p) => p.category === category).length;
            return (
              <Reveal key={category} delayMs={idx * 60}>
                <Link
                  href={`/catalog?category=${encodeURIComponent(category)}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-500/50 hover:shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className={`relative aspect-[4/3] overflow-hidden ${meta.isStudio ? "bg-zinc-50 dark:bg-zinc-800" : "bg-zinc-900"}`}>
                    <div className={`absolute inset-0 bg-gradient-to-br ${meta.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
                    <Image
                      src={meta.previewImage}
                      alt={category}
                      width={320}
                      height={240}
                      className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.07] ${
                        meta.isStudio ? "object-contain p-3" : "object-cover"
                      }`}
                    />
                    <span className="absolute top-2.5 right-2.5 rounded-lg bg-zinc-950/70 px-2 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
                      {count}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <h3 className="text-xs font-bold tracking-tight text-zinc-950 transition-colors group-hover:text-orange-600 dark:text-white dark:group-hover:text-orange-400">
                      {category}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {meta.subtitle}
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ─────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                Editor&apos;s Picks
              </p>
              <h2 className="mt-1.5 text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                Featured Flagship Gear
              </h2>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
            >
              See all <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product, index) => (
            <Reveal key={product.id} delayMs={(index % 3) * 60}>
              <ProductCard product={product} prioritizeImage={index < 3} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── NEW ARRIVALS ──────────────────────────────────────────────────── */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 p-8 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-blue-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
                  Just Dropped
                </div>
                <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  New Arrivals
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  The latest Sony, Apple, DJI and Asus releases.
                </p>
              </div>
              <Link
                href="/catalog?sort=newest"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-zinc-950 transition-all hover:bg-orange-500 hover:text-white"
              >
                View All New <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {newestProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── HOT DEALS ─────────────────────────────────────────────────────── */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                <Flame className="h-3.5 w-3.5" aria-hidden />
                On Sale
              </div>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                Hot Deals This Week
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Flagships and essentials with real savings — updated regularly.
              </p>
            </div>
            <Link
              href="/catalog?deals=true"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
            >
              All deals <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {hotDeals.map((product, index) => (
            <Reveal key={product.id} delayMs={(index % 4) * 55}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── TOP RATED ─────────────────────────────────────────────────────── */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
                Community Favourites
              </div>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                Highest Rated Gear
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Sorted by customer ratings across thousands of reviews.
              </p>
            </div>
            <Link
              href="/catalog?sort=rating-desc"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-orange-600 dark:text-zinc-400 dark:hover:text-orange-400"
            >
              Sort by rating <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {topRated.map((product, index) => (
            <Reveal key={product.id} delayMs={(index % 4) * 55}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── TRUST BADGES ──────────────────────────────────────────────────── */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-4 overflow-hidden rounded-3xl border border-zinc-200 bg-white sm:grid-cols-2 lg:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            {[
              {
                icon: Truck,
                title: "Free Delivery",
                desc: "On all hardware orders over $150. Tracked express courier.",
                color: "text-blue-500",
                bg: "bg-blue-50 dark:bg-blue-950/30",
              },
              {
                icon: ShieldCheck,
                title: "2-Year Warranty",
                desc: "Full coverage on displays, drivers, and battery packs.",
                color: "text-green-600",
                bg: "bg-green-50 dark:bg-green-950/30",
              },
              {
                icon: PackageCheck,
                title: "30-Day Returns",
                desc: "No-questions returns within 30 days of delivery.",
                color: "text-orange-600",
                bg: "bg-orange-50 dark:bg-orange-950/30",
              },
              {
                icon: Zap,
                title: "Expert Support",
                desc: "Live chat with our hardware specialists 7 days a week.",
                color: "text-purple-600",
                bg: "bg-purple-50 dark:bg-purple-950/30",
              },
            ].map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="flex items-start gap-4 p-6">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}>
                  <Icon className={`h-5 w-5 ${color}`} aria-hidden />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-950 dark:text-white">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
