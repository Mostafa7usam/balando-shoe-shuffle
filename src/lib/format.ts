import { roundDownForDisplay } from "@/lib/site-stats";

export function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

export function formatCount(value: number) {
  // Counts are rounded down so the page never overstates what is listed.
  const rounded = roundDownForDisplay(value);
  return rounded < value ? `${formatNumber(rounded)}+` : formatNumber(value);
}

export function formatPrice(value: number) {
  return Math.round(value).toLocaleString("en-US");
}

export function formatEGP(value: number) {
  return `EGP ${formatPrice(value)}`;
}
