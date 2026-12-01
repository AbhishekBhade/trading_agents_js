import test from 'node:test';
import assert from 'node:assert/strict';
import { sma, ema, rsi, macd, bollingerBands, computeTechnicals } from '../src/compute/indicators.js';

test('moving averages SMA and EMA calculate correct values', () => {
  const prices = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
  const sma5 = sma(prices, 5);

  assert.equal(sma5[0], null);
  assert.equal(sma5[3], null);
  assert.equal(sma5[4], 12); // (10+11+12+13+14)/5 = 12
  assert.equal(sma5[5], 13); // (11+12+13+14+15)/5 = 13

  const ema5 = ema(prices, 5);
  assert.equal(ema5[4], 12);
  assert.ok(ema5[5] > 12);
});

test('RSI oscillates within 0 and 100', () => {
  const prices = [100, 102, 101, 103, 105, 104, 106, 108, 107, 109, 111, 110, 112, 114, 113, 115, 117];
  const rsi14 = rsi(prices, 14);

  const val = rsi14[rsi14.length - 1];
  assert.ok(val >= 0 && val <= 100);
  assert.ok(val > 50); // Steady uptrend
});

test('computeTechnicals generates complete technical snapshot', () => {
  const closes = Array.from({ length: 50 }, (_, i) => 100 + i * 0.5);
  const snapshot = computeTechnicals({ closes });

  assert.ok(snapshot.latest_close > 100);
  assert.ok(snapshot.sma_20 > 0);
  assert.ok(snapshot.rsi_14 > 0);
  assert.ok(snapshot.trend_summary.includes("Bullish"));
});
