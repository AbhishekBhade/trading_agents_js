// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { defineTool } from "./tool.js";
import { defaultDataRegistry } from "../data/provider-registry.js";
import {
  computeRisk,
  computeRelative,
  computeTechnicals,
  computeDcf,
  computeWacc,
  computePortfolioRisk,
  optimizePortfolio,
  computeCorrelationMatrix,
  evaluateExpression
} from "../compute/index.js";

export const returnsRiskTool = defineTool({
  name: "returns_risk",
  kind: "compute",
  description: "Compute return, annualized volatility, 95% historical 1-day VaR, expected shortfall, max drawdown, Sharpe and Sortino ratios.",
  parameters: {
    type: "object",
    properties: {
      series: { type: "object", description: "Price series object with dates and values (or reference to price_history e.g. { ref: 'e1' })" },
      risk_free_pct: { type: "number", description: "Risk-free rate percentage (default: 4.0)" }
    },
    required: ["series"]
  },
  label: (args) => `Return & risk analysis for ${args.series?.symbol || args.series?.label || "series"}`,
  run: async ({ series, risk_free_pct = 4.0 }, { evidence, dataRegistry = defaultDataRegistry }) => {
    let resolvedSeries = evidence ? evidence.resolveReferences(series) : series;
    if ((!resolvedSeries.dates || resolvedSeries.dates.length === 0) && (resolvedSeries.symbol || resolvedSeries.label)) {
      resolvedSeries = await dataRegistry.getPriceHistory(resolvedSeries.symbol || resolvedSeries.label, 90);
    }
    const input = {
      label: resolvedSeries.symbol || resolvedSeries.label || "Asset",
      dates: resolvedSeries.dates || [],
      values: resolvedSeries.closes || resolvedSeries.values || []
    };
    const res = computeRisk(input, { riskFreeRatePct: risk_free_pct });
    return {
      payload: res,
      provenance: { source: "Quantitative Risk Model", subject: input.label, as_of: res.to },
      summary: `${res.label} Vol: ${res.volatility_pct}%, Max DD: ${res.max_drawdown?.depth_pct}%, 1d VaR(95%): ${res.var_95_1d_pct}%, Sharpe: ${res.sharpe}`
    };
  }
});

export const betaTool = defineTool({
  name: "beta",
  kind: "compute",
  description: "Compute CAPM Beta, correlation, R-squared, Jensen's Alpha, and tracking error of an asset against a benchmark (e.g. SPY).",
  parameters: {
    type: "object",
    properties: {
      asset_series: { type: "object", description: "Asset price series" },
      benchmark_series: { type: "object", description: "Benchmark price series (e.g. SPY)" },
      risk_free_pct: { type: "number", description: "Risk-free rate %" }
    },
    required: ["asset_series", "benchmark_series"]
  },
  label: (args) => `Beta analysis`,
  run: async ({ asset_series, benchmark_series, risk_free_pct = 4.0 }, { evidence }) => {
    const sA = evidence ? evidence.resolveReferences(asset_series) : asset_series;
    const sB = evidence ? evidence.resolveReferences(benchmark_series) : benchmark_series;

    const inputA = { label: sA.symbol || "Asset", dates: sA.dates, values: sA.closes || sA.values };
    const inputB = { label: sB.symbol || "Benchmark", dates: sB.dates, values: sB.closes || sB.values };

    const res = computeRelative(inputA, inputB, { riskFreeRatePct: risk_free_pct });
    return {
      payload: res,
      provenance: { source: "Relative Asset Benchmark Model", subject: `${inputA.label} vs ${inputB.label}` },
      summary: `Beta: ${res.beta}, Correlation: ${res.correlation}, Alpha: ${res.alpha_pct}%`
    };
  }
});

export const technicalsTool = defineTool({
  name: "technicals",
  kind: "compute",
  description: "Calculate technical indicator snapshot: SMA (20, 50, 200), RSI (14), MACD (12,26,9), Bollinger Bands, and trend tone.",
  parameters: {
    type: "object",
    properties: {
      series: { type: "object", description: "Daily bars object with closes, highs, lows" }
    },
    required: ["series"]
  },
  label: (args) => `Technical indicators snapshot`,
  run: async ({ series }, { evidence, dataRegistry = defaultDataRegistry }) => {
    let s = evidence ? evidence.resolveReferences(series) : series;
    if ((!s.closes || s.closes.length === 0) && (s.symbol || s.label)) {
      s = await dataRegistry.getPriceHistory(s.symbol || s.label, 90);
    }
    const res = computeTechnicals(s);
    return {
      payload: res,
      provenance: { source: "Technical Indicators Engine", subject: s.symbol || "Asset" },
      summary: `RSI(14): ${res.rsi_14} [${res.momentum_summary}], MACD Hist: ${res.macd?.histogram}, Trend: ${res.trend_summary}`
    };
  }
});

export const dcfTool = defineTool({
  name: "dcf",
  kind: "compute",
  description: "Run an intrinsic Discounted Cash Flow (DCF) valuation model with multi-stage projections and a 2D sensitivity grid.",
  parameters: {
    type: "object",
    properties: {
      base_fcf: { type: "number", description: "Baseline Free Cash Flow (in dollars)" },
      stages: { type: "array", description: "Array of { years, growth_pct }" },
      terminal_growth_pct: { type: "number", description: "Perpetual terminal growth rate % (default: 2.5)" },
      discount_pct: { type: "number", description: "Discount rate / WACC % (default: 9.0)" },
      net_debt: { type: "number", description: "Total debt minus cash" },
      shares: { type: "number", description: "Total diluted shares outstanding" },
      current_price: { type: "number", description: "Current market share price" }
    },
    required: ["discount_pct"]
  },
  label: (args) => `DCF Valuation Model`,
  run: async (inputs, { evidence }) => {
    const resolved = evidence ? evidence.resolveReferences(inputs) : inputs;
    const res = computeDcf(resolved);
    return {
      payload: res,
      provenance: { source: "Discounted Cash Flow Valuation Engine" },
      summary: `DCF Implied Price: $${res.implied_price_per_share} (Enterprise Value: $${(res.enterprise_value / 1e9).toFixed(1)}B, Margin of Safety: ${res.margin_of_safety_pct || 0}%)`
    };
  }
});

export const waccTool = defineTool({
  name: "wacc",
  kind: "compute",
  description: "Compute Weighted Average Cost of Capital (WACC) via CAPM.",
  parameters: {
    type: "object",
    properties: {
      risk_free_pct: { type: "number" },
      beta: { type: "number" },
      equity_risk_premium_pct: { type: "number" },
      cost_of_debt_pct: { type: "number" },
      tax_rate_pct: { type: "number" },
      equity_value: { type: "number" },
      debt_value: { type: "number" }
    },
    required: ["equity_value"]
  },
  label: () => `WACC Calculator`,
  run: async (inputs) => {
    const res = computeWacc(inputs);
    return {
      payload: res,
      provenance: { source: "WACC Cost of Capital Model" },
      summary: `WACC: ${res.wacc_pct}% (Cost of Equity: ${res.cost_of_equity_pct}%, After-tax Debt: ${res.after_tax_cost_of_debt_pct}%)`
    };
  }
});

export const portfolioRiskTool = defineTool({
  name: "portfolio_risk",
  kind: "compute",
  description: "Compute multi-asset portfolio volatility, correlation matrix, asset risk shares, and diversification ratio.",
  parameters: {
    type: "object",
    properties: {
      holdings: { type: "array", description: "Array of { label, weight, dates, values }" }
    },
    required: ["holdings"]
  },
  label: () => `Portfolio Risk Analysis`,
  run: async ({ holdings }, { evidence }) => {
    const resolved = evidence ? evidence.resolveReferences(holdings) : holdings;
    const res = computePortfolioRisk(resolved);
    return {
      payload: res,
      provenance: { source: "Portfolio Risk & Covariance Model" },
      summary: `Portfolio Volatility: ${res.portfolio_volatility_pct}%, Diversification Ratio: ${res.diversification_ratio}`
    };
  }
});

export const correlationTool = defineTool({
  name: "correlation",
  kind: "compute",
  description: "Compute pairwise Pearson correlation matrix across multiple asset price series.",
  parameters: {
    type: "object",
    properties: {
      series_list: { type: "array", description: "Array of price series objects" }
    },
    required: ["series_list"]
  },
  label: () => `Correlation Matrix`,
  run: async ({ series_list }, { evidence }) => {
    const resolved = evidence ? evidence.resolveReferences(series_list) : series_list;
    const res = computeCorrelationMatrix(resolved);
    return {
      payload: res,
      provenance: { source: "Cross-Asset Correlation Model" },
      summary: `Correlation computed for ${res.labels?.join(", ")} over ${res.common_sessions} sessions`
    };
  }
});

export const calcTool = defineTool({
  name: "calc",
  kind: "compute",
  description: "Exact arithmetic calculator for financial statement ratios, margins, and growth calculations.",
  parameters: {
    type: "object",
    properties: {
      expression: { type: "string", description: "Arithmetic formula, e.g. '(35082 - 30040) / 30040 * 100'" }
    },
    required: ["expression"]
  },
  label: (args) => `Calc: ${args.expression}`,
  run: async ({ expression }) => {
    const res = evaluateExpression(expression);
    return {
      payload: { expression, result: res },
      provenance: { source: "Exact Arithmetic Calc" },
      summary: `${expression} = ${res}`
    };
  }
});
