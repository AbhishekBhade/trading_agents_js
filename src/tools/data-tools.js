// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { defineTool } from "./tool.js";
import { defaultDataRegistry } from "../data/provider-registry.js";

export const quoteTool = defineTool({
  name: "quote",
  kind: "data",
  description: "Get real-time market quote, latest price, day change, 52-week range, and market cap for a symbol.",
  parameters: {
    type: "object",
    properties: {
      symbol: { type: "string", description: "Ticker symbol, e.g. NVDA, AAPL, MSFT, SPY" }
    },
    required: ["symbol"]
  },
  label: (args) => `Quote for ${args.symbol}`,
  run: async ({ symbol }, { dataRegistry = defaultDataRegistry }) => {
    const q = await dataRegistry.getQuote(symbol);
    return {
      payload: q,
      provenance: { source: q.source, subject: q.symbol, as_of: q.as_of },
      summary: `${q.symbol} $${q.price} (${q.change_pct >= 0 ? "+" : ""}${q.change_pct}%) [Cap: $${(q.market_cap / 1e9).toFixed(1)}B]`
    };
  }
});

export const priceHistoryTool = defineTool({
  name: "price_history",
  kind: "data",
  description: "Get historical daily OHLCV price bars for a symbol over a specified number of sessions.",
  parameters: {
    type: "object",
    properties: {
      symbol: { type: "string", description: "Ticker symbol, e.g. NVDA, SPY" },
      days: { type: "number", description: "Number of historical days (default: 90)" }
    },
    required: ["symbol"]
  },
  label: (args) => `Price history for ${args.symbol} (${args.days || 90}d)`,
  run: async ({ symbol, days = 90 }, { dataRegistry = defaultDataRegistry }) => {
    const bars = await dataRegistry.getPriceHistory(symbol, days);
    return {
      payload: bars,
      provenance: { source: bars.source, subject: symbol, as_of: bars.dates[bars.dates.length - 1] },
      summary: `${symbol} ${bars.dates.length} daily bars from ${bars.dates[0]} to ${bars.dates[bars.dates.length - 1]}`
    };
  }
});

export const statementsTool = defineTool({
  name: "statements",
  kind: "data",
  description: "Get filed financial statements: Income Statement, Balance Sheet, and Cash Flow Statement.",
  parameters: {
    type: "object",
    properties: {
      symbol: { type: "string", description: "Ticker symbol, e.g. NVDA" }
    },
    required: ["symbol"]
  },
  label: (args) => `Financial statements for ${args.symbol}`,
  run: async ({ symbol }, { dataRegistry = defaultDataRegistry }) => {
    const st = await dataRegistry.getStatements(symbol);
    const latestQ = st.income_statement[0];
    return {
      payload: st,
      provenance: { source: st.source, subject: symbol, period: latestQ.period },
      summary: `${symbol} Statements: ${latestQ.period} Rev $${(latestQ.revenue / 1e9).toFixed(2)}B, Net Income $${(latestQ.net_income / 1e9).toFixed(2)}B`
    };
  }
});

export const profileTool = defineTool({
  name: "profile",
  kind: "data",
  description: "Get company business profile, sector, industry, shares outstanding, and valuation ratios.",
  parameters: {
    type: "object",
    properties: {
      symbol: { type: "string", description: "Ticker symbol" }
    },
    required: ["symbol"]
  },
  label: (args) => `Profile for ${args.symbol}`,
  run: async ({ symbol }, { dataRegistry = defaultDataRegistry }) => {
    const prof = await dataRegistry.getProfile(symbol);
    return {
      payload: prof,
      provenance: { source: prof.source, subject: symbol },
      summary: `${prof.name} (${prof.sector} / ${prof.industry}): P/E ${prof.pe_ratio}, Beta ${prof.beta}`
    };
  }
});

export const estimatesTool = defineTool({
  name: "estimates",
  kind: "data",
  description: "Get consensus analyst earnings estimates, revenue targets, ratings, and next earnings report date.",
  parameters: {
    type: "object",
    properties: {
      symbol: { type: "string", description: "Ticker symbol" }
    },
    required: ["symbol"]
  },
  label: (args) => `Estimates for ${args.symbol}`,
  run: async ({ symbol }, { dataRegistry = defaultDataRegistry }) => {
    const est = await dataRegistry.getEstimates(symbol);
    return {
      payload: est,
      provenance: { source: est.source, subject: symbol },
      summary: `${symbol} Next Earnings: ${est.next_earnings_date}, Consensus EPS $${est.consensus_eps}, Mean Target $${est.target_price_mean}`
    };
  }
});

export const macroSeriesTool = defineTool({
  name: "macro_series",
  kind: "data",
  description: "Get macroeconomic indicators: 10-year Treasury yield, Effective Fed Funds rate, CPI inflation, GDP.",
  parameters: {
    type: "object",
    properties: {
      series_id: { type: "string", description: "Series ID (10y_yield, fed_funds_rate, cpi_yoy, gdp_growth_qoq, or 'all')" }
    }
  },
  label: (args) => `Macro series (${args.series_id || "all"})`,
  run: async ({ series_id = "all" }, { dataRegistry = defaultDataRegistry }) => {
    const macro = await dataRegistry.getMacroSeries(series_id);
    return {
      payload: macro,
      provenance: { source: macro.source, subject: "Macro Economy" },
      summary: `Macro Data: ${series_id === "all" ? "10Y Yield, Fed Funds, CPI, GDP, Unemployment" : macro.name + " = " + macro.value + macro.unit}`
    };
  }
});

export const newsTool = defineTool({
  name: "news",
  kind: "data",
  description: "Get recent corporate events and financial headlines for a stock symbol.",
  parameters: {
    type: "object",
    properties: {
      symbol: { type: "string", description: "Ticker symbol" }
    },
    required: ["symbol"]
  },
  label: (args) => `News for ${args.symbol}`,
  run: async ({ symbol }, { dataRegistry = defaultDataRegistry }) => {
    const news = await dataRegistry.getNews(symbol);
    return {
      payload: news,
      provenance: { source: news.source, subject: symbol },
      summary: `${symbol}: ${news.articles.length} news articles found (latest: "${news.articles[0]?.title.slice(0, 50)}...")`
    };
  }
});
