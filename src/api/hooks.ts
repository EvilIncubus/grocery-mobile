import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import type {
  Address,
  AddressRequest,
  BasketFill,
  Cart,
  CategoryTree,
  DeliverySlot,
  Order,
  PageResponse,
  Payment,
  PaymentMethod,
  Product,
  Quote,
  Recipe,
  Reviews,
} from "@/types";
import { api } from "./client";

const PAGE = 20;

export function useProducts(filters: { q?: string; categoryId?: number }) {
  return useInfiniteQuery({
    queryKey: ["products", filters],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => api<PageResponse<Product>>("/product", { params: { ...filters, page: pageParam, size: PAGE } }),
    getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
  });
}

export const useProduct = (id: number) => useQuery({ queryKey: ["product", id], queryFn: () => api<Product>(`/product/${id}`) });
export const useDeals = () => useQuery({ queryKey: ["deals"], queryFn: () => api<Product[]>("/product/deals") });
export const useAisles = () => useQuery({ queryKey: ["aisles"], queryFn: () => api<CategoryTree[]>("/category/with-product-types"), staleTime: 600_000 });
export const useRecipes = () => useQuery({ queryKey: ["recipes"], queryFn: () => api<Recipe[]>("/recipes") });
export const useRecipe = (slug: string) => useQuery({ queryKey: ["recipes", slug], queryFn: () => api<Recipe>(`/recipes/${slug}`) });

function useCustomer() {
  const { user } = useAuth();
  return { id: user?.id ?? 0, on: user?.role === "CUSTOMER" };
}

export const useReviews = (productId: number) => {
  const me = useCustomer();
  return useQuery({ queryKey: ["reviews", productId, me.id], queryFn: () => api<Reviews>(`/product/${productId}/reviews`) });
};

export function useSaveReview(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { rating: number; comment?: string }) => api(`/product/${productId}/reviews`, { method: "POST", body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["reviews"] });
      qc.invalidateQueries({ queryKey: ["product", productId] });
    },
  });
}

// --- basket ---
export function useCart() {
  const me = useCustomer();
  return useQuery({ queryKey: ["cart", me.id], queryFn: () => api<Cart>("/cart/me"), enabled: me.on });
}

function useCartMutation<V>(fn: (v: V) => Promise<Cart | undefined>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }) });
}

export const useAddToCart = () =>
  useCartMutation((v: { productId: number; quantity: number }) => api<Cart>("/cart/items", { method: "POST", body: v }));
export const useSetQuantity = () =>
  useCartMutation((v: { id: number; quantity: number }) => api<Cart>(`/cart/items/${v.id}`, { method: "PATCH", body: { quantity: v.quantity } }));
export const useRemoveFromCart = () => useCartMutation((id: number) => api<undefined>(`/cart/items/${id}`, { method: "DELETE" }));
export const useAddRecipe = () => useCartMutation((slug: string) => api<BasketFill>(`/recipes/${slug}/basket`, { method: "POST" }) as never);
export const useReorder = () => useCartMutation((id: number) => api<BasketFill>(`/orders/${id}/reorder`, { method: "POST" }) as never);

// --- checkout ---
export const useAddresses = () => useQuery({ queryKey: ["addresses"], queryFn: () => api<Address[]>("/addresses") });
export function useAddAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AddressRequest) => api<Address>("/addresses", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });
}
export const useSlots = () => useQuery({ queryKey: ["slots"], queryFn: () => api<DeliverySlot[]>("/delivery/slots") });
export const useQuote = (promoCode: string | null, total: number) =>
  useQuery({
    queryKey: ["quote", promoCode, total],
    queryFn: () => api<Quote>("/checkout/quote", { method: "POST", body: { promoCode } }),
    enabled: total > 0,
    placeholderData: keepPreviousData,
    retry: false,
  });

export function usePlaceOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { addressId: number; deliveryDate?: string; deliverySlot?: string; promoCode?: string }) =>
      api<Order>("/orders", { method: "POST", body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function usePay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { orderId: number; method: PaymentMethod }) =>
      api<Payment>("/payments", { method: "POST", body: { ...body, simulateOutcome: "SUCCESS" } }),
    onSuccess: (p) => {
      qc.invalidateQueries({ queryKey: ["order", p.orderId] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

// --- orders: polled so a status change by staff shows up by itself ---
export function useMyOrders() {
  const me = useCustomer();
  return useQuery({
    queryKey: ["orders", me.id],
    queryFn: () => api<PageResponse<Order>>("/orders/me", { params: { page: 0, size: 30 } }),
    enabled: me.on,
    refetchInterval: 20_000,
  });
}
export const useOrder = (id: number) => useQuery({ queryKey: ["order", id], queryFn: () => api<Order>(`/orders/${id}`), refetchInterval: 15_000 });
export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api<Order>(`/orders/${id}/cancel`, { method: "POST" }),
    onSuccess: (o) => {
      qc.setQueryData(["order", o.id], o);
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

// --- favourites and mail ---
export function useFavourites() {
  const me = useCustomer();
  return useQuery({ queryKey: ["favourites", me.id], queryFn: () => api<Product[]>("/favourites"), enabled: me.on });
}
export function useToggleFavourite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, on }: { productId: number; on: boolean }) =>
      api(`/favourites/${productId}`, { method: on ? "PUT" : "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["favourites"] }),
  });
}

export interface Email {
  id: number;
  recipient: string;
  firstName?: string;
  kind: string;
  orderId: number;
  total: number;
  createdAt: string;
}
export function useEmails() {
  const { user } = useAuth();
  return useQuery({ queryKey: ["outbox", user?.id], queryFn: () => api<Email[]>("/outbox"), enabled: !!user, refetchInterval: 30_000 });
}
