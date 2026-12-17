import type { OrderStatus } from "./common";

export interface OrderItem {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imageUrl?: string | null;
  /** set when the line was sold on a use-by deal; unitPrice is then the deal price */
  regularPrice?: number | null;
}

export interface Order {
  id: number;
  userId: number;
  addressId: number;
  status: OrderStatus;
  totalPrice: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  subtotal?: number;
  discount?: number;
  deliveryFee?: number;
  promoCode?: string | null;
  deliveryDate?: string | null;
  customerName?: string;
  deliverySlot?: string | null;
}

export interface Address {
  id: number;
  city: string;
  street: string;
  houseNumber: string;
  apartment?: string;
  postalCode: string;
}

export interface CreateOrderRequest {
  addressId: number;
  deliveryDate?: string;
  deliverySlot?: string;
  promoCode?: string;
}

export interface AddressRequest {
  city: string;
  street: string;
  houseNumber: string;
  apartment?: string;
  postalCode: string;
}

export interface OrderStatusRequest {
  status: OrderStatus;
}
