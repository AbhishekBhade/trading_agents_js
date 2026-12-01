// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { round, simpleReturns, sampleStdDev, mean, alignSeries } from "./series.js";
import { STAT_THRESHOLDS } from "../contracts/constants.js";

/**
 * Computes return, volatility, drawdowns, VaR, and risk-adjusted ratios for a price series.
 * @param {object} series - { label, dates, values, perYear = 252 }
 * @param {object} [options] - { riskFreeRatePct = 0 }
 */
export function computeRisk(series, options = {}) {
  const { label = "Asset", dates = [], values = [], perYear = 252 } = series;
  const { riskFreeRatePct = 0 } = options;

  if (values.length < 2) {
    return { label, error: "insufficient data points to compute risk metrics" };
  }

  const returnsObj = simpleReturns(dates, values);
  const rawReturns = returnsObj.map(r => r.return_raw);
  const n = rawReturns.length;
  const notes = [];

  const firstClose = values[0];
  const lastClose = values[values.length - 1];
  const totalReturnPct = ((lastClose - firstClose) / firstClose) * 100;

  // Annualized return (geometric)
  let annualizedReturnPct = null;
  const calendarDays = (new Date(dates[dates.length - 1]) - new Date(dates[0])) / (1000 * 60 * 60 * 24);
  if (calendarDays >= STAT_THRESHOLDS.annualizedDaysMin && firstClose > 0 && lastClose > 0) {
    const years = calendarDays / 365.25;
    annualizedReturnPct = ((lastClose / firstClose) ** (1 / years) - 1) * 100;
  }

  // Volatility
  let volatilityPct = null;
  let volatility20dPct = null;
  if (n >= STAT_THRESHOLDS.minReturnsForVol) {
    const dailyStd = sampleStdDev(rawReturns);
    volatilityPct = dailyStd * Math.sqrt(perYear) * 100;

    if (n >= 20) {
      const recent20 = rawReturns.slice(-20);
      volatility20dPct = sampleStdDev(recent20) * Math.sqrt(perYear) * 100;
    }
  } else {
    notes.push(`at least ${STAT_THRESHOLDS.minReturnsForVol} returns needed for full volatility`);
  }

  // Drawdown tracking: Peak, Trough, Recovery
  let peak = values[0];
  let peakDate = dates[0];
  let maxDrawdownPct = 0;
  let troughDate = dates[0];
  let troughIndex = 0;
  let peakIndex = 0;

  for (let i = 1; i < values.length; i++) {
    const price = values[i];
    if (price > peak) {
      peak = price;
      peakDate = dates[i];
    } else {
      const dd = (price - peak) / peak;
      if (dd < maxDrawdownPct) {
        maxDrawdownPct = dd;
        troughDate = dates[i];
        troughIndex = i;
        peakIndex = dates.indexOf(peakDate);
      }
    }
  }

  // Check if recovered after trough
  let recoveredDate = null;
  if (maxDrawdownPct < 0) {
    const troughPeak = values[peakIndex];
    for (let i = troughIndex + 1; i < values.length; i++) {
      if (values[i] >= troughPeak) {
        recoveredDate = dates[i];
        break;
      }
    }
  }

  // Historical 1-day 95% VaR and Expected Shortfall
  let var951dPct = null;
  let shortfall951dPct = null;
  if (n >= STAT_THRESHOLDS.minReturnsForVaR) {
    const sorted = [...rawReturns].sort((a, b) => a - b);
    const varIdx = Math.floor(n * 0.05);
    var951dPct = Math.abs(sorted[varIdx] * 100);

    const tail = sorted.slice(0, varIdx);
    if (tail.length > 0) {
      shortfall951dPct = Math.abs(mean(tail) * 100);
    }
  } else {
    notes.push(`at least ${STAT_THRESHOLDS.minReturnsForVaR} returns needed for historical VaR`);
  }

  // Best & Worst Days
  let bestDay = null;
  let worstDay = null;
  if (returnsObj.length > 0) {
    let best = returnsObj[0];
    let worst = returnsObj[0];
    for (const r of returnsObj) {
      if (r.return_pct > best.return_pct) best = r;
      if (r.return_pct < worst.return_pct) worst = r;
    }
    bestDay = { date: best.date, return_pct: best.return_pct };
    worstDay = { date: worst.date, return_pct: worst.return_pct };
  }

  // Sharpe, Sortino, Calmar
  let sharpe = null;
  let sortino = null;
  let calmar = null;

  if (annualizedReturnPct !== null && volatilityPct !== null && volatilityPct > 0) {
    sharpe = (annualizedReturnPct - riskFreeRatePct) / volatilityPct;

    // Downside deviation for Sortino
    const dailyRf = (riskFreeRatePct / 100) / perYear;
    const downsideDiffs = rawReturns.map(r => Math.min(0, r - dailyRf) ** 2);
    const downsideDev = Math.sqrt(mean(downsideDiffs)) * Math.sqrt(perYear) * 100;
    if (downsideDev > 0) {
      sortino = (annualizedReturnPct - riskFreeRatePct) / downsideDev;
    }
  }

  if (annualizedReturnPct !== null && maxDrawdownPct < 0) {
    calmar = annualizedReturnPct / Math.abs(maxDrawdownPct * 100);
  }

  return {
    label,
    from: dates[0],
    to: dates[dates.length - 1],
    last_close: round(lastClose),
    returns_count: n,
    total_return_pct: round(totalReturnPct),
    annualized_return_pct: round(annualizedReturnPct),
    volatility_pct: round(volatilityPct),
    volatility_20d_pct: round(volatility20dPct),
    max_drawdown: {
      depth_pct: round(maxDrawdownPct * 100),
      peak: peakDate,
      trough: troughDate,
      recovered: recoveredDate
    },
    var_95_1d_pct: round(var951dPct),
    shortfall_95_1d_pct: round(shortfall951dPct),
    best_day: bestDay,
    worst_day: worstDay,
    sharpe: round(sharpe),
    sortino: round(sortino),
    calmar: round(calmar),
    notes
  };
}

/**
 * Computes beta, correlation, and alpha of an asset relative to a benchmark.
 */
export function computeRelative(assetSeries, benchmarkSeries, options = {}) {
  const { riskFreeRatePct = 0, perYear = 252 } = options;
  const aligned = alignSeries(assetSeries, benchmarkSeries);
  const n = aligned.dates.length;

  if (n < STAT_THRESHOLDS.minReturnsForBeta) {
    return {
      asset: assetSeries.label,
      benchmark: benchmarkSeries.label,
      error: `insufficient overlapping returns (found ${n}, needed ${STAT_THRESHOLDS.minReturnsForBeta})`
    };
  }

  const retAsset = simpleReturns(aligned.dates, aligned.valuesA).map(r => r.return_raw);
  const retBench = simpleReturns(aligned.dates, aligned.valuesB).map(r => r.return_raw);

  const meanA = mean(retAsset);
  const meanB = mean(retBench);

  let cov = 0;
  let varB = 0;
  let varA = 0;

  for (let i = 0; i < retAsset.length; i++) {
    const da = retAsset[i] - meanA;
    const db = retBench[i] - meanB;
    cov += da * db;
    varB += db ** 2;
    varA += da ** 2;
  }

  cov /= (retAsset.length - 1);
  varB /= (retAsset.length - 1);
  varA /= (retAsset.length - 1);

  const beta = varB > 0 ? cov / varB : 1;
  const correlation = (varA > 0 && varB > 0) ? cov / Math.sqrt(varA * varB) : 0;
  const rSquared = correlation ** 2;

  // Annualized Alpha (Jensen's Alpha)
  const annRetA = meanA * perYear * 100;
  const annRetB = meanB * perYear * 100;
  const alphaPct = annRetA - (riskFreeRatePct + beta * (annRetB - riskFreeRatePct));

  // Tracking error
  const diffs = retAsset.map((a, i) => a - retBench[i]);
  const trackingErrorPct = sampleStdDev(diffs) * Math.sqrt(perYear) * 100;
  const infoRatio = trackingErrorPct > 0 ? (annRetA - annRetB) / trackingErrorPct : null;

  return {
    asset: assetSeries.label,
    benchmark: benchmarkSeries.label,
    from: aligned.dates[0],
    to: aligned.dates[n - 1],
    overlapping_sessions: n,
    beta: round(beta, 3),
    correlation: round(correlation, 3),
    r_squared: round(rSquared, 3),
    alpha_pct: round(alphaPct),
    tracking_error_pct: round(trackingErrorPct),
    information_ratio: round(infoRatio),
    annualized_return_asset: round(annRetA),
    annualized_return_benchmark: round(annRetB)
  };
}
