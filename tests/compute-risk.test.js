import test from 'node:test';
import assert from 'node:assert/strict';
import { computeRisk, computeRelative } from '../src/compute/risk.js';

test('computeRisk calculates volatility, drawdowns, and VaR accurately', () => {
  const dates = [];
  const values = [];
  let price = 100;

  for (let i = 0; i < 110; i++) {
    dates.push(`2026-01-${String(i + 1).padStart(2, "0")}`);
    price *= (1 + (i % 2 === 0 ? 0.02 : -0.015));
    values.push(price);
  }

  const series = { label: "TEST", dates, values };
  const res = computeRisk(series);

  assert.equal(res.label, "TEST");
  assert.ok(res.returns_count > 100);
  assert.ok(res.volatility_pct > 0);
  assert.ok(res.max_drawdown.depth_pct <= 0);
  assert.ok(res.var_95_1d_pct > 0);
  assert.ok(res.shortfall_95_1d_pct >= res.var_95_1d_pct);
});

test('computeRelative computes beta and correlation against benchmark', () => {
  const dates = [];
  const valuesA = [];
  const valuesB = [];
  let pA = 100;
  let pB = 100;

  for (let i = 0; i < 80; i++) {
    dates.push(`2026-02-${String(i + 1).padStart(2, "0")}`);
    const move = (i % 2 === 0 ? 0.01 : -0.01);
    pA *= (1 + move * 1.5);
    pB *= (1 + move);
    valuesA.push(pA);
    valuesB.push(pB);
  }

  const sA = { label: "ASSET", dates, values: valuesA };
  const sB = { label: "BENCH", dates, values: valuesB };

  const rel = computeRelative(sA, sB);
  assert.equal(rel.asset, "ASSET");
  assert.equal(rel.benchmark, "BENCH");
  assert.ok(rel.beta > 1.0);
  assert.ok(rel.correlation > 0.9);
});
