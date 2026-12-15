export type ProductCategory =
  | "Laptops & Tablets"
  | "Audio & Smart Home"
  | "Phones & Wearables"
  | "Peripherals & Displays"
  | "Creator Gear";

export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
  priceDelta?: number;
  inStock: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  tagline: string;
  description: string;
  brand: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  badge?: "New" | "Best Seller" | "Hot Deal" | "Limited";
  featured?: boolean;
  image: string;
  images: string[];
  imageStyle: "studio" | "lifestyle";
  variants: ProductVariant[];
  specs: ProductSpec[];
  highlights: string[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "rating-desc"
  | "newest";
