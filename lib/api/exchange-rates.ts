import { http, unwrap } from "./client";
import type { ApiResponse, ExchangeRates } from "./types";

export const exchangeRates = {
  latest: () => unwrap(http.get<ApiResponse<ExchangeRates>>("/exchange-rates")),
};
