// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { round, simpleReturns } from "./series.js";

/**
 * Computes covariance matrix for multiple return series.
 * @param {Array<Array<number>>} matrix - columns of returns
 */
export function computeCovarianceMatrix(matrix) {
  const p = matrix.length;
  const n = matrix[0]?.length || 0;
  if (p === 0 || n < 2) return [];

  const means = matrix.map(col => col.reduce((a, b) => a + b, 0) / n);
  const cov = Array.from({ length: p }, () => new Array(p).fill(0));

  for (let i = 0; i < p; i++) {
    for (let j = i; j < p; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += (matrix[i][k] - means[i]) * (matrix[j][k] - means[j]);
      }
      const val = sum / (n - 1);
      cov[i][j] = val;
      cov[j][i] = val;
    }
  }
  return cov;
}

/**
 * Computes multi-asset portfolio risk and risk contributions.
 * @param {Array<{ label: string, weight: number, dates: Array<string>, values: Array<number> }>} holdings
 * @param {number} [perYear=252]
 */
export function computePortfolioRisk(holdings, perYear = 252) {
  if (!holdings || holdings.length === 0) return { error: "no holdings provided" };

  // Normalize weights
  const totalWeight = holdings.reduce((acc, h) => acc + (h.weight || 0), 0);
  const weights = holdings.map(h => (h.weight || 0) / (totalWeight || 1));

  // Extract common dates
  const dateSets = holdings.map(h => new Set(h.dates));
  let commonDates = [...dateSets[0]];
  for (let i = 1; i < dateSets.length; i++) {
    commonDates = commonDates.filter(d => dateSets[i].has(d));
  }
  commonDates.sort();

  if (commonDates.length < 20) {
    return { error: "fewer than 20 common dates across holdings" };
  }

  // Get aligned returns
  const returnMatrix = holdings.map(h => {
    const valMap = new Map(h.dates.map((d, i) => [d, h.values[i]]));
    const alignedVals = commonDates.map(d => valMap.get(d));
    return simpleReturns(commonDates, alignedVals).map(r => r.return_raw);
  });

  const covMatrix = computeCovarianceMatrix(returnMatrix);
  const p = holdings.length;

  // Portfolio Variance = w' * Sigma * w
  let portVariance = 0;
  for (let i = 0; i < p; i++) {
    for (let j = 0; j < p; j++) {
      portVariance += weights[i] * weights[j] * covMatrix[i][j];
    }
  }

  const portVolDaily = Math.sqrt(Math.max(0, portVariance));
  const portVolAnn = portVolDaily * Math.sqrt(perYear) * 100;

  // Marginal contribution to risk (MCR) & Percentage contribution
  const riskShares = [];
  for (let i = 0; i < p; i++) {
    let marginalRisk = 0;
    for (let j = 0; j < p; j++) {
      marginalRisk += weights[j] * covMatrix[i][j];
    }
    const assetVolDaily = Math.sqrt(Math.max(0, covMatrix[i][i]));
    const contribution = portVariance > 0 ? (weights[i] * marginalRisk) / portVariance : 1 / p;
    riskShares.push({
      label: holdings[i].label,
      weight_pct: round(weights[i] * 100, 1),
      standalone_vol_pct: round(assetVolDaily * Math.sqrt(perYear) * 100, 1),
      risk_share_pct: round(contribution * 100, 1)
    });
  }

  // Weighted average individual volatility vs portfolio volatility = Diversification Ratio
  const weightedIndVol = riskShares.reduce((acc, r) => acc + (r.weight_pct / 100) * r.standalone_vol_pct, 0);
  const diversificationRatio = portVolAnn > 0 ? weightedIndVol / portVolAnn : 1.0;

  return {
    common_dates_count: commonDates.length,
    portfolio_volatility_pct: round(portVolAnn, 2),
    diversification_ratio: round(diversificationRatio, 2),
    holdings: riskShares
  };
}
