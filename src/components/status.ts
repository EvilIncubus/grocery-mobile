import { t } from "@/i18n";
import type { OrderStatus } from "@/types";

const LABELS: Record<OrderStatus, string> = {
  NEW: "New",
  PENDING_PAYMENT: "Pending payment",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const statusLabel = (s: OrderStatus) => t(LABELS[s]);
export const statusColor = (s: OrderStatus) =>
  ({ NEW: "#868E96", PENDING_PAYMENT: "#EF6F06", CONFIRMED: "#2C7D53", PROCESSING: "#4C6EF5", SHIPPED: "#1098AD", DELIVERED: "#22613F", CANCELLED: "#E03131" })[s];
