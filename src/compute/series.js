// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

/**
 * Rounds a number to a fixed number of decimal places (default 2).
 * Returns null if value is null or undefined.
 */
export function round(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Computes simple daily percentage returns between consecutive values.
 * Returns array of { date, return_pct }.
 */
export function simpleReturns(dates, values) {
  const results = [];
  for (let i = 1; i < values.length; i++) {
    const prev = values[i - 1];
    const curr = values[i];
    if (prev !== null && curr !== null && prev > 0) {
      const ret = (curr - prev) / prev;
      results.push({ date: dates[i], return_pct: round(ret * 100, 4), return_raw: ret });
    }
  }
  return results;
}

/**
 * Aligns two dated series on matching dates (inner join).
 * Returns { dates, valuesA, valuesB }.
 */
export function alignSeries(seriesA, seriesB) {
  const mapB = new Map();
  for (let i = 0; i < seriesB.dates.length; i++) {
    mapB.set(seriesB.dates[i], seriesB.values[i]);
  }

  const commonDates = [];
  const commonA = [];
  const commonB = [];

  for (let i = 0; i < seriesA.dates.length; i++) {
    const date = seriesA.dates[i];
    if (mapB.has(date)) {
      const valA = seriesA.values[i];
      const valB = mapB.get(date);
      if (valA !== null && valB !== null) {
        commonDates.push(date);
        commonA.push(valA);
        commonB.push(valB);
      }
    }
  }

  return { dates: commonDates, valuesA: commonA, valuesB: commonB };
}

/**
 * Mean of an array of numbers.
 */
export function mean(arr) {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((acc, v) => acc + v, 0) / arr.length;
}

/**
 * Sample variance of an array of numbers.
 */
export function sampleVariance(arr) {
  if (!arr || arr.length < 2) return 0;
  const m = mean(arr);
  const sumSq = arr.reduce((acc, v) => acc + (v - m) ** 2, 0);
  return sumSq / (arr.length - 1);
}

/**
 * Sample standard deviation.
 */
export function sampleStdDev(arr) {
  return Math.sqrt(sampleVariance(arr));
}
