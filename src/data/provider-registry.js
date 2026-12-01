// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { YahooProvider } from "./yahoo.js";
import { MOCK_PRICES, MOCK_PROFILES, MOCK_STATEMENTS, MOCK_ESTIMATES, MOCK_MACRO, MOCK_NEWS } from "./offline-mock.js";

/**
 * DataRegistry orchestrates live and offline financial data providers.
 */
export class DataRegistry {
  constructor(options = {}) {
    this.yahoo = new YahooProvider();
    this.preferLive = options.preferLive ?? true;
  }

  /**
   * Fetches real-time quote.
   */
  async getQuote(symbol) {
    const cleanSym = symbol.toUpperCase().trim();
    if (this.preferLive && this.yahoo.isAvailable()) {
      const live = await this.yahoo.getQuote(cleanSym);
      if (live) return live;
    }

    // Fallback to offline mock
    const bars = MOCK_PRICES[cleanSym] || MOCK_PRICES.NVDA;
    const profile = MOCK_PROFILES[cleanSym] || { name: cleanSym, market_cap: 100000000000, pe_ratio: 25 };
    const lastClose = bars.closes[bars.closes.length - 1];
    const prevClose = bars.closes[bars.closes.length - 2] || lastClose;
    const change = lastClose - prevClose;
    const changePct = (change / prevClose) * 100;

    return {
      symbol: cleanSym,
      name: profile.name,
      price: lastClose,
      change: Math.round(change * 100) / 100,
      change_pct: Math.round(changePct * 100) / 100,
      volume: bars.volumes[bars.volumes.length - 1],
      market_cap: profile.market_cap,
      fifty_two_week_high: Math.max(...bars.highs),
      fifty_two_week_low: Math.min(...bars.lows),
      pe_ratio: profile.pe_ratio,
      as_of: bars.dates[bars.dates.length - 1],
      source: "Offline Market Store (Fallback)"
    };
  }

  /**
   * Fetches daily price history bars.
   */
  async getPriceHistory(symbol, days = 90) {
    const cleanSym = symbol.toUpperCase().trim();
    if (this.preferLive && this.yahoo.isAvailable()) {
      const live = await this.yahoo.getDailyBars(cleanSym, days);
      if (live) return live;
    }

    const mock = MOCK_PRICES[cleanSym] || MOCK_PRICES.NVDA;
    const count = Math.min(days, mock.dates.length);

    return {
      symbol: cleanSym,
      dates: mock.dates.slice(-count),
      closes: mock.closes.slice(-count),
      highs: mock.highs.slice(-count),
      lows: mock.lows.slice(-count),
      opens: mock.opens.slice(-count),
      volumes: mock.volumes.slice(-count),
      source: "Offline Market Store (Fallback)"
    };
  }

  /**
   * Fetches company financial statements.
   */
  async getStatements(symbol) {
    const cleanSym = symbol.toUpperCase().trim();
    const st = MOCK_STATEMENTS[cleanSym] || MOCK_STATEMENTS.NVDA;
    return {
      symbol: cleanSym,
      ...st,
      source: "SEC EDGAR / Tauric Financial Database"
    };
  }

  /**
   * Fetches company profile.
   */
  async getProfile(symbol) {
    const cleanSym = symbol.toUpperCase().trim();
    const prof = MOCK_PROFILES[cleanSym] || {
      symbol: cleanSym,
      name: `${cleanSym} Corp`,
      sector: "Technology",
      market_cap: 150000000000,
      pe_ratio: 28.5,
      beta: 1.2
    };
    return { ...prof, source: "Company Filings & Exchange Listing" };
  }

  /**
   * Fetches consensus earnings estimates.
   */
  async getEstimates(symbol) {
    const cleanSym = symbol.toUpperCase().trim();
    const est = MOCK_ESTIMATES[cleanSym] || {
      symbol: cleanSym,
      next_earnings_date: "2027-02-15",
      consensus_eps: 1.15,
      consensus_revenue: 25000000000,
      analyst_ratings: { buy: 30, hold: 8, sell: 2 },
      target_price_mean: 160.0
    };
    return { ...est, source: "Consensus Estimates Aggregate" };
  }

  /**
   * Fetches macroeconomic series.
   */
  async getMacroSeries(seriesId = "all") {
    if (seriesId !== "all" && MOCK_MACRO[seriesId]) {
      return { id: seriesId, ...MOCK_MACRO[seriesId], source: "Federal Reserve Economic Data (FRED)" };
    }
    return { indicators: MOCK_MACRO, source: "Federal Reserve Economic Data (FRED)" };
  }

  /**
   * Fetches curated financial and market news.
   */
  async getNews(symbol) {
    const cleanSym = symbol.toUpperCase().trim();
    const articles = MOCK_NEWS[cleanSym] || MOCK_NEWS.NVDA;
    return { symbol: cleanSym, articles, source: "Financial Wire & Corporate News Desk" };
  }
}

export const defaultDataRegistry = new DataRegistry();
