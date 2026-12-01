// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

/**
 * Yahoo Finance Live Provider.
 * Safely wraps yahoo-finance2 if installed, with automatic graceful fallback.
 */

let yahooFinance = null;

try {
  const mod = await import("yahoo-finance2");
  yahooFinance = mod.default || mod;
} catch {
  // yahoo-finance2 not installed or unavailable; will use fallback
}

export class YahooProvider {
  constructor() {
    this.name = "Yahoo Finance";
  }

  isAvailable() {
    return yahooFinance !== null;
  }

  async getQuote(symbol) {
    if (!this.isAvailable()) return null;
    try {
      const q = await yahooFinance.quote(symbol);
      return {
        symbol: q.symbol,
        name: q.longName || q.shortName || q.symbol,
        price: q.regularMarketPrice,
        change: q.regularMarketChange,
        change_pct: q.regularMarketChangePercent,
        volume: q.regularMarketVolume,
        market_cap: q.marketCap,
        fifty_two_week_high: q.fiftyTwoWeekHigh,
        fifty_two_week_low: q.fiftyTwoWeekLow,
        pe_ratio: q.trailingPE,
        as_of: q.regularMarketTime ? new Date(q.regularMarketTime).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
        source: "Yahoo Finance Live"
      };
    } catch {
      return null;
    }
  }

  async getDailyBars(symbol, days = 120) {
    if (!this.isAvailable()) return null;
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - Math.round(days * 1.5));
      const chart = await yahooFinance.chart(symbol, {
        period1: startDate.toISOString().split("T")[0],
        interval: "1d"
      });

      if (!chart || !chart.quotes || chart.quotes.length === 0) return null;

      const dates = [];
      const closes = [];
      const highs = [];
      const lows = [];
      const opens = [];
      const volumes = [];

      for (const q of chart.quotes) {
        if (q.date && q.close !== null && q.close !== undefined) {
          dates.push(new Date(q.date).toISOString().split("T")[0]);
          closes.push(q.adjclose || q.close);
          highs.push(q.high || q.close);
          lows.push(q.low || q.close);
          opens.push(q.open || q.close);
          volumes.push(q.volume || 0);
        }
      }

      return {
        symbol,
        dates,
        closes,
        highs,
        lows,
        opens,
        volumes,
        source: "Yahoo Finance Live"
      };
    } catch {
      return null;
    }
  }
}
