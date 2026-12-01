import test from 'node:test';
import assert from 'node:assert/strict';
import { computeWacc, computeDcf } from '../src/compute/valuation.js';

test('computeWacc calculates weighted cost of capital correctly', () => {
  const wacc = computeWacc({
    risk_free_pct: 4.0,
    beta: 1.2,
    equity_risk_premium_pct: 5.0,
    cost_of_debt_pct: 5.0,
    tax_rate_pct: 20.0,
    equity_value: 800,
    debt_value: 200
  });

  // Cost of equity: 4.0 + 1.2*5.0 = 10.0%
  assert.equal(wacc.cost_of_equity_pct, 10);
  // After-tax debt: 5.0 * (1 - 0.20) = 4.0%
  assert.equal(wacc.after_tax_cost_of_debt_pct, 4);
  // Weight equity: 800/1000 = 0.8, debt: 0.2
  // Wacc: 0.8*10 + 0.2*4 = 8.8%
  assert.equal(wacc.wacc_pct, 8.8);
});

test('computeDcf calculates enterprise value, implied share price and sensitivity grid', () => {
  const dcf = computeDcf({
    base_fcf: 1000,
    stages: [{ years: 5, growth_pct: 10 }],
    terminal_growth_pct: 2.5,
    discount_pct: 8.5,
    net_debt: 200,
    shares: 100,
    current_price: 150
  });

  assert.ok(dcf.enterprise_value > 0);
  assert.ok(dcf.equity_value > 0);
  assert.ok(dcf.implied_price_per_share > 0);
  assert.equal(dcf.sensitivity_grid.length, 3);
  assert.equal(dcf.sensitivity_grid[0].values.length, 3);
});
