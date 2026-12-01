// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { round, simpleReturns } from "./series.js";
import { computeCovarianceMatrix } from "./portfolio.js";

/**
 * Computes pairwise Pearson correlation matrix for multiple series.
 */
export function computeCorrelationMatrix(seriesList) {
  if (!seriesList || seriesList.length < 2) {
    return { error: "at least two series are required for correlation matrix" };
  }

  const dateSets = seriesList.map(s => new Set(s.dates));
  let commonDates = [...dateSets[0]];
  for (let i = 1; i < dateSets.length; i++) {
    commonDates = commonDates.filter(d => dateSets[i].has(d));
  }
  commonDates.sort();

  if (commonDates.length < 15) {
    return { error: "insufficient common dates across series (less than 15)" };
  }

  const returnMatrix = seriesList.map(s => {
    const valMap = new Map(s.dates.map((d, i) => [d, s.values[i]]));
    const alignedVals = commonDates.map(d => valMap.get(d));
    return simpleReturns(commonDates, alignedVals).map(r => r.return_raw);
  });

  const cov = computeCovarianceMatrix(returnMatrix);
  const p = seriesList.length;
  const labels = seriesList.map(s => s.label);
  const matrix = Array.from({ length: p }, () => new Array(p).fill(0));

  for (let i = 0; i < p; i++) {
    for (let j = 0; j < p; j++) {
      const denom = Math.sqrt(cov[i][i] * cov[j][j]);
      const corr = denom > 0 ? cov[i][j] / denom : 0;
      matrix[i][j] = round(corr, 3);
    }
  }

  return {
    labels,
    common_sessions: commonDates.length,
    correlation_matrix: matrix
  };
}
