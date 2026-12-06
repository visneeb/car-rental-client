"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  exchangeRates,
  type CurrencyRegions,
  type ExchangeRates,
} from "@/lib/api";
import { guessCurrency } from "@/lib/currency";

const KEY = "display-currency";
const CHANGED = "display-currency-changed";
// Stored when the visitor turns estimates off, so we don't guess again.
export const NO_ESTIMATE = "none";

// Used when the browser refuses storage: the choice then lasts until reload.
let unsaved: string | null = null;

// `regions` is null until the server has answered; no guess is made before then.
function read(regions: CurrencyRegions | null) {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved;
  } catch {}
  const guess =
    regions &&
    guessCurrency(
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      navigator.language,
      regions,
    );
  return unsaved ?? guess ?? NO_ESTIMATE;
}

function save(currency: string) {
  unsaved = currency;
  try {
    localStorage.setItem(KEY, currency);
  } catch {}
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange); // changed in another tab
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const CurrencyContext = createContext<{
  currency: string;
  setCurrency: (currency: string) => void;
  rates: ExchangeRates | null;
} | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const currency = useSyncExternalStore(
    subscribe,
    () => read(rates),
    () => NO_ESTIMATE,
  );

  useEffect(() => {
    // Estimates are an extra: without rates, only the branch prices show.
    exchangeRates.latest().then(setRates, () => {});
  }, []);

  return (
    <CurrencyContext value={{ currency, setCurrency: save, rates }}>
      {children}
    </CurrencyContext>
  );
}

/** Null outside the provider, where no estimates are shown. */
export const useCurrency = () => useContext(CurrencyContext);
