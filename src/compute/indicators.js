// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { round } from "./series.js";

/**
 * Simple Moving Average (SMA).
 */
export function sma(values, period) {
  const result = new Array(values.length).fill(null);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) result[i] = sum / period;
  }
  return result;
}

/**
 * Exponential Moving Average (EMA).
 */
export function ema(values, period) {
  const result = new Array(values.length).fill(null);
  if (values.length < period) return result;

  // Seed with SMA
  let sum = 0;
  for (let i = 0; i < period; i++) sum += values[i];
  result[period - 1] = sum / period;

  const multiplier = 2 / (period + 1);
  for (let i = period; i < values.length; i++) {
    result[i] = (values[i] - result[i - 1]) * multiplier + result[i - 1];
  }
  return result;
}

/**
 * Wilder's Relative Strength Index (RSI).
 */
export function rsi(values, period = 14) {
  const result = new Array(values.length).fill(null);
  if (values.length <= period) return result;

  let gainSum = 0;
  let lossSum = 0;

  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff > 0) gainSum += diff;
    else lossSum += Math.abs(diff);
  }

  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;

  result[period] = avgLoss === 0 ? 100 : 100 - (100 / (1 + avgGain / avgLoss));

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    result[i] = avgLoss === 0 ? 100 : 100 - (100 / (1 + avgGain / avgLoss));
  }

  return result;
}

/**
 * Moving Average Convergence Divergence (MACD).
 */
export function macd(values, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
  const fastEma = ema(values, fastPeriod);
  const slowEma = ema(values, slowPeriod);

  const macdLine = new Array(values.length).fill(null);
  const validMacdValues = [];
  const validMacdIndices = [];

  for (let i = 0; i < values.length; i++) {
    if (fastEma[i] !== null && slowEma[i] !== null) {
      macdLine[i] = fastEma[i] - slowEma[i];
      validMacdValues.push(macdLine[i]);
      validMacdIndices.push(i);
    }
  }

  const signalLine = new Array(values.length).fill(null);
  const histogram = new Array(values.length).fill(null);

  if (validMacdValues.length >= signalPeriod) {
    const signalEma = ema(validMacdValues, signalPeriod);
    for (let j = 0; j < validMacdValues.length; j++) {
      const origIdx = validMacdIndices[j];
      signalLine[origIdx] = signalEma[j];
      if (signalLine[origIdx] !== null) {
        histogram[origIdx] = macdLine[origIdx] - signalLine[origIdx];
      }
    }
  }

  return { macd: macdLine, signal: signalLine, histogram };
}

/**
 * Bollinger Bands (default 20 period, 2 std dev).
 */
export function bollingerBands(values, period = 20, multiplier = 2) {
  const middle = sma(values, period);
  const upper = new Array(values.length).fill(null);
  const lower = new Array(values.length).fill(null);

  for (let i = period - 1; i < values.length; i++) {
    const slice = values.slice(i - period + 1, i + 1);
    const m = middle[i];
    const std = Math.sqrt(slice.reduce((acc, v) => acc + (v - m) ** 2, 0) / period);
    upper[i] = m + multiplier * std;
    lower[i] = m - multiplier * std;
  }

  return { upper, middle, lower };
}

/**
 * Average True Range (ATR).
 */
export function atr(highs, lows, closes, period = 14) {
  const tr = new Array(closes.length).fill(null);
  tr[0] = highs[0] - lows[0];

  for (let i = 1; i < closes.length; i++) {
    const hl = highs[i] - lows[i];
    const hc = Math.abs(highs[i] - closes[i - 1]);
    const lc = Math.abs(lows[i] - closes[i - 1]);
    tr[i] = Math.max(hl, hc, lc);
  }

  const result = new Array(closes.length).fill(null);
  if (closes.length < period) return result;

  let sum = 0;
  for (let i = 0; i < period; i++) sum += tr[i];
  result[period - 1] = sum / period;

  for (let i = period; i < closes.length; i++) {
    result[i] = (result[i - 1] * (period - 1) + tr[i]) / period;
  }

  return result;
}

/**
 * Technical summary package for a given set of daily bars.
 */
export function computeTechnicals(bars) {
  const { closes, highs = [], lows = [] } = bars;
  const n = closes.length;
  if (n < 20) return { error: "at least 20 bars needed to compute technical indicators" };

  const sma20 = sma(closes, 20);
  const sma50 = sma(closes, 50);
  const sma200 = sma(closes, 200);
  const rsi14 = rsi(closes, 14);
  const macdData = macd(closes);
  const bb = bollingerBands(closes, 20, 2);

  const latestIdx = n - 1;
  const lastClose = closes[latestIdx];

  return {
    latest_close: round(lastClose),
    sma_20: round(sma20[latestIdx]),
    sma_50: round(sma50[latestIdx]),
    sma_200: round(sma200[latestIdx]),
    rsi_14: round(rsi14[latestIdx]),
    macd: {
      line: round(macdData.macd[latestIdx], 3),
      signal: round(macdData.signal[latestIdx], 3),
      histogram: round(macdData.histogram[latestIdx], 3)
    },
    bollinger: {
      upper: round(bb.upper[latestIdx]),
      middle: round(bb.middle[latestIdx]),
      lower: round(bb.lower[latestIdx])
    },
    trend_summary: lastClose > (sma50[latestIdx] || 0) ? "Bullish (Above 50 SMA)" : "Bearish (Below 50 SMA)",
    momentum_summary: rsi14[latestIdx] > 70 ? "Overbought" : (rsi14[latestIdx] < 30 ? "Oversold" : "Neutral")
  };
}
