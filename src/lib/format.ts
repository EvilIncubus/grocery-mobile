import { locale, t } from "@/i18n";

export const formatMoney = (amount: number) =>
  new Intl.NumberFormat(locale(), { style: "currency", currency: "USD" }).format(amount);

export const formatDate = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString(locale(), { year: "numeric", month: "short", day: "numeric" });

export const formatDay = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { weekday: "short", month: "short", day: "numeric" });

export function localToday(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function daysUntil(date: string): number {
  const at = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
  return Math.round((at(date.slice(0, 10)) - at(localToday())) / 86_400_000);
}

export function dealDayLabel(until: string): string {
  const days = daysUntil(until);
  if (days <= 0) return t("today");
  if (days === 1) return t("tomorrow");
  return new Date(`${until}T12:00:00`).toLocaleDateString(locale(), { weekday: "long" });
}
