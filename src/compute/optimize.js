// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { round } from "./series.js";
import { computePortfolioRisk } from "./portfolio.js";

/**
 * Computes optimized portfolio allocation weights (Equal Weight, Minimum Variance approximation, Risk Parity).
 */
export function optimizePortfolio(holdings, method = "risk_parity") {
  if (!holdings || holdings.length === 0) return { error: "no holdings provided" };
  const p = holdings.length;

  if (method === "equal_weight") {
    const w = 1 / p;
    const testHoldings = holdings.map(h => ({ ...h, weight: w }));
    const risk = computePortfolioRisk(testHoldings);
    return { method, allocation: testHoldings.map(h => ({ label: h.label, weight_pct: round(w * 100, 1) })), ...risk };
  }

  // Inverse volatility weighting (heuristic for Risk Parity)
  const volPerAsset = holdings.map(h => {
    const risk = computePortfolioRisk([h]);
    return risk.portfolio_volatility_pct || 20;
  });

  const invVols = volPerAsset.map(v => (v > 0 ? 1 / v : 1));
  const sumInv = invVols.reduce((a, b) => a + b, 0);
  const weights = invVols.map(iv => iv / sumInv);

  const testHoldings = holdings.map((h, i) => ({ ...h, weight: weights[i] }));
  const risk = computePortfolioRisk(testHoldings);

  return {
    method: "risk_parity_approx",
    allocation: testHoldings.map(h => ({ label: h.label, weight_pct: round(h.weight * 100, 1) })),
    ...risk
  };
}
