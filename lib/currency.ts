// Guessing the visitor's currency and estimating prices in it. The tables come from the
// server; the visitor's time zone and language never leave the browser.
import type { CurrencyRegions } from "@/lib/api";

/** The likely currency for a time zone and a language tag such as "th-TH"; null if unsure. */
export function guessCurrency(
  timeZone: string,
  language: string,
  { currencyByRegion, regionByTimeZone }: CurrencyRegions,
) {
  // The time zone says where the device is; the language is only a preference.
  const region =
    regionByTimeZone[timeZone] ?? language.split("-")[1]?.toUpperCase();
  return (region && currencyByRegion[region]) || null;
}

/** `amount` of `from` in `to`, using rates per EUR; null when either is unknown. */
export function convert(
  amount: number,
  from: string,
  to: string,
  rates: Record<string, number>,
) {
  const a = rates[from];
  const b = rates[to];
  return a && b ? (amount / a) * b : null;
}
