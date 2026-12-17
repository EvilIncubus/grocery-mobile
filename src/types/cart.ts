import type { Status } from "./common";

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  status: Status;
  imageUrl?: string | null;
  /** when part of the line is on a use-by deal: that many units at this price (lineTotal includes it) */
  dealPrice?: number | null;
  dealQuantity?: number | null;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total: number;
}

export interface AddCartItemRequest {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}
