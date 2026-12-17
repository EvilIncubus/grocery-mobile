import type { Status } from "./common";

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  status: Status;
  availableQuantity: number;
  productType: { id: number; name: string };
  vendor: { id: number; name: string };
  imageUrl?: string;
  /** set while some units are close to their use-by date and sell cheaper */
  deal?: Deal | null;
  /** average of 1-5 star reviews; null when nobody reviewed it yet */
  rating?: number | null;
  reviewCount?: number;
}

/** A use-by deal: `quantity` units at `price` (`percent` off) until `until` (yyyy-mm-dd). */
export interface Deal {
  percent: number;
  price: number;
  quantity: number;
  until: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  status: Status;
}

export interface ProductType {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  status: Status;
}

export interface Vendor {
  id: number;
  name: string;
  status: Status;
}

export interface CategoryTree extends Category {
  productTypes: { id: number; name: string; status: Status }[];
}

export interface Batch {
  id: number;
  productId: number;
  quantity: number;
  purchasePrice: number;
  expirationDate: string;
  status: Status;
  createdAt: string;
  /** ORDERED: on its way from the supplier. IN_STOCK: on sale. WRITTEN_OFF: thrown away. */
  stage: BatchStage;
  initialQuantity?: number | null;
  expectedDate?: string | null;
  receivedAt?: string | null;
  wasteQuantity?: number | null;
  productName: string;
  imageUrl?: string | null;
  vendorName: string;
}

export type BatchStage = "ORDERED" | "IN_STOCK" | "WRITTEN_OFF";

// --- request payloads ---
export interface CategoryRequest {
  name: string;
  description: string;
}

export interface ProductTypeRequest {
  name: string;
  description: string;
  categoryId: number;
}

export interface ProductRequest {
  name: string;
  description: string;
  price: number;
  productTypeId: number;
  vendorId: number;
}

export interface VendorRequest {
  name: string;
}

export interface BatchRequest {
  productId: number;
  quantity: number;
  purchasePrice: number;
  expirationDate: string;
}

export interface PriceRequest {
  price: number;
}

export type ProductSort = "price-asc" | "price-desc" | "name" | "newest";

export interface ProductFilters {
  /** free-text search over name and description */
  q?: string;
  sort?: ProductSort;
  categoryId?: number;
  productTypeId?: number;
  vendorId?: number;
  minPrice?: number;
  maxPrice?: number;
}
