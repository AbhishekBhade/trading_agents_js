// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

/**
 * Standard Data Provider Contract
 * All financial data providers (Yahoo, SEC, offline mocks) conform to these shapes.
 */

export const DATA_CAPABILITIES = {
  quote: "quote",
  priceHistory: "price_history",
  statements: "statements",
  estimates: "estimates",
  profile: "profile",
  filings: "filings",
  filingSection: "filing_section",
  macroSeries: "macro_series",
  markets: "markets",
  news: "news"
};
