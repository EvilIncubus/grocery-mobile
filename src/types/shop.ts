import type { Product } from "./catalog";

/** Checkout, reviews, favourites and recipes. Matches backend dto/api/EngagementDtos. */
export interface DeliverySlot {
  date: string;
  slot: string;
  available: number;
}

export interface Quote {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  freeDeliveryFrom: number;
  promoCode: string | null;
  promoDescription: string | null;
}

export type PromoType = "PERCENT" | "AMOUNT" | "FREE_DELIVERY";

export interface PromoCode {
  id: number;
  code: string;
  type: PromoType;
  value: number;
  minSubtotal: number;
  active: boolean;
  expiresOn: string | null;
  timesUsed: number;
}

export interface PromoRequest {
  code: string;
  type: PromoType;
  value?: number;
  minSubtotal?: number;
  expiresOn?: string;
}

export interface Review {
  id: number;
  author: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  mine: boolean;
}

export interface Reviews {
  average: number | null;
  count: number;
  breakdown: number[];
  reviews: Review[];
  canReview: boolean;
}

export interface BasketFill {
  added: number;
  skipped: string[];
}

export interface Recipe {
  slug: string;
  title: string;
  description: string;
  minutes: number;
  servings: number;
  steps: string[];
  ingredients: { product: Product; quantity: number }[];
  total: number;
}
