// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { round } from "./series.js";

/**
 * Computes CAPM Cost of Equity and WACC.
 * @param {object} inputs
 * @param {number} inputs.risk_free_pct
 * @param {number} inputs.beta
 * @param {number} inputs.equity_risk_premium_pct
 * @param {number} inputs.cost_of_debt_pct
 * @param {number} inputs.tax_rate_pct
 * @param {number} inputs.equity_value - Market Cap
 * @param {number} inputs.debt_value - Total Debt
 */
export function computeWacc(inputs) {
  const {
    risk_free_pct = 4.0,
    beta = 1.0,
    equity_risk_premium_pct = 5.0,
    cost_of_debt_pct = 5.0,
    tax_rate_pct = 21.0,
    equity_value = 100,
    debt_value = 0
  } = inputs;

  if (equity_value <= 0 || debt_value < 0) {
    return { error: "equity value must be positive and debt value non-negative" };
  }

  const costOfEquity = risk_free_pct + beta * equity_risk_premium_pct;
  const afterTaxCostOfDebt = cost_of_debt_pct * (1 - tax_rate_pct / 100);
  const totalValue = equity_value + debt_value;
  const equityWeight = equity_value / totalValue;
  const debtWeight = debt_value / totalValue;
  const wacc = equityWeight * costOfEquity + debtWeight * afterTaxCostOfDebt;

  return {
    cost_of_equity_pct: round(costOfEquity, 2),
    after_tax_cost_of_debt_pct: round(afterTaxCostOfDebt, 2),
    equity_weight: round(equityWeight, 4),
    debt_weight: round(debtWeight, 4),
    wacc_pct: round(wacc, 2)
  };
}

/**
 * Computes Discounted Cash Flow (DCF) model and sensitivity table.
 * @param {object} inputs
 */
export function computeDcf(inputs) {
  const {
    base_fcf,
    flows,
    stages = [{ years: 5, growth_pct: 10 }],
    terminal_growth_pct = 2.5,
    discount_pct = 9.0,
    net_debt = 0,
    shares = 1,
    current_price
  } = inputs;

  const discountRate = discount_pct / 100;
  const terminalGrowth = terminal_growth_pct / 100;

  if (discountRate <= terminalGrowth) {
    return { error: "discount rate (WACC) must be strictly greater than the terminal growth rate" };
  }

  // 1. Determine projected cash flows
  let projectedFlows = [];
  if (flows && Array.isArray(flows) && flows.length > 0) {
    projectedFlows = [...flows];
  } else if (base_fcf !== undefined && base_fcf !== null) {
    let currentFcf = base_fcf;
    for (const stage of stages) {
      const g = stage.growth_pct / 100;
      for (let y = 0; y < stage.years; y++) {
        currentFcf *= (1 + g);
        projectedFlows.push(currentFcf);
      }
    }
  } else {
    return { error: "either 'flows' array or 'base_fcf' with 'stages' must be provided" };
  }

  // 2. Discount projected flows to present value
  let pvFlows = 0;
  const detailedFlows = [];
  for (let i = 0; i < projectedFlows.length; i++) {
    const year = i + 1;
    const factor = 1 / ((1 + discountRate) ** year);
    const pv = projectedFlows[i] * factor;
    pvFlows += pv;
    detailedFlows.push({
      year,
      fcf: round(projectedFlows[i]),
      discount_factor: round(factor, 4),
      present_value: round(pv)
    });
  }

  // 3. Terminal value perpetuity
  const lastFlow = projectedFlows[projectedFlows.length - 1];
  const terminalFcf = lastFlow * (1 + terminalGrowth);
  const terminalValue = terminalFcf / (discountRate - terminalGrowth);
  const terminalPv = terminalValue / ((1 + discountRate) ** projectedFlows.length);

  // 4. Enterprise and Equity value
  const enterpriseValue = pvFlows + terminalPv;
  const equityValue = enterpriseValue - net_debt;
  const impliedPricePerShare = shares > 0 ? equityValue / shares : null;

  // 5. Sensitivity grid: WACC +/- 1% vs Terminal Growth +/- 0.5%
  const gridWacc = [discount_pct - 1, discount_pct, discount_pct + 1];
  const gridGrowth = [terminal_growth_pct - 0.5, terminal_growth_pct, terminal_growth_pct + 0.5];
  const sensitivity = [];

  for (const w of gridWacc) {
    const row = { wacc_pct: w, values: [] };
    for (const g of gridGrowth) {
      const wR = w / 100;
      const gR = g / 100;
      if (wR > gR) {
        let pvF = 0;
        for (let i = 0; i < projectedFlows.length; i++) {
          pvF += projectedFlows[i] / ((1 + wR) ** (i + 1));
        }
        const tv = (lastFlow * (1 + gR)) / (wR - gR);
        const tvPv = tv / ((1 + wR) ** projectedFlows.length);
        const eqVal = (pvF + tvPv) - net_debt;
        const pps = shares > 0 ? eqVal / shares : null;
        row.values.push({ growth_pct: g, implied_price: round(pps) });
      } else {
        row.values.push({ growth_pct: g, implied_price: null });
      }
    }
    sensitivity.push(row);
  }

  return {
    flows: detailedFlows,
    present_value_of_flows: round(pvFlows),
    terminal_value: round(terminalValue),
    present_value_of_terminal: round(terminalPv),
    terminal_share_pct: round((terminalPv / enterpriseValue) * 100, 1),
    enterprise_value: round(enterpriseValue),
    net_debt: round(net_debt),
    equity_value: round(equityValue),
    implied_price_per_share: round(impliedPricePerShare),
    current_price: current_price ? round(current_price) : null,
    margin_of_safety_pct: (current_price && impliedPricePerShare)
      ? round(((impliedPricePerShare - current_price) / current_price) * 100)
      : null,
    sensitivity_grid: sensitivity
  };
}
