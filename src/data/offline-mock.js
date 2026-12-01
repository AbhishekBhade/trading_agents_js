// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

/**
 * High-fidelity offline financial dataset for instant, deterministic testing and offline research.
 */

// Generate 90 historical daily bars for NVDA, AAPL, MSFT, SPY
function generateBars(basePrice, trend, vol, days = 120) {
  const dates = [];
  const closes = [];
  const highs = [];
  const lows = [];
  const opens = [];
  const volumes = [];

  const now = new Date("2026-11-20T16:00:00Z");
  let price = basePrice;

  // Generate business days going backwards
  const tempDates = [];
  let d = new Date(now);
  while (tempDates.length < days) {
    const dayOfWeek = d.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      tempDates.unshift(d.toISOString().split("T")[0]);
    }
    d.setDate(d.getDate() - 1);
  }

  for (let i = 0; i < tempDates.length; i++) {
    const change = (Math.sin(i / 5) * 0.015 + trend * 0.001 + (Math.cos(i / 3) * vol * 0.02));
    price = Math.max(1, price * (1 + change));
    const dayHigh = price * 1.015;
    const dayLow = price * 0.985;
    const dayOpen = (price + price * (1 - change)) / 2;

    dates.push(tempDates[i]);
    closes.push(Math.round(price * 100) / 100);
    highs.push(Math.round(dayHigh * 100) / 100);
    lows.push(Math.round(dayLow * 100) / 100);
    opens.push(Math.round(dayOpen * 100) / 100);
    volumes.push(Math.round(20000000 + Math.sin(i) * 5000000));
  }

  return { dates, closes, highs, lows, opens, volumes };
}

export const MOCK_PRICES = {
  NVDA: generateBars(140.0, 0.4, 0.6, 120),
  AAPL: generateBars(225.0, 0.1, 0.3, 120),
  MSFT: generateBars(420.0, 0.2, 0.3, 120),
  SPY: generateBars(585.0, 0.15, 0.2, 120),
  QQQ: generateBars(505.0, 0.2, 0.3, 120),
  TLT: generateBars(92.0, -0.05, 0.25, 120)
};

export const MOCK_PROFILES = {
  NVDA: {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    sector: "Technology",
    industry: "Semiconductors",
    market_cap: 3450000000000,
    shares_outstanding: 24500000000,
    pe_ratio: 45.2,
    forward_pe: 31.4,
    price_to_sales: 28.5,
    dividend_yield_pct: 0.03,
    beta: 1.68,
    currency: "USD",
    summary: "NVIDIA Corporation pioneers GPU-accelerated computing and AI datacenter hardware architectures."
  },
  AAPL: {
    symbol: "AAPL",
    name: "Apple Inc.",
    sector: "Technology",
    industry: "Consumer Electronics",
    market_cap: 3420000000000,
    shares_outstanding: 15200000000,
    pe_ratio: 33.8,
    forward_pe: 28.1,
    price_to_sales: 8.9,
    dividend_yield_pct: 0.45,
    beta: 1.10,
    currency: "USD",
    summary: "Apple Inc. designs consumer electronics, software, and cloud services, powered by Apple Silicon."
  },
  MSFT: {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    sector: "Technology",
    industry: "Software - Infrastructure",
    market_cap: 3150000000000,
    shares_outstanding: 7430000000,
    pe_ratio: 32.5,
    forward_pe: 27.2,
    price_to_sales: 12.8,
    dividend_yield_pct: 0.72,
    beta: 1.15,
    currency: "USD",
    summary: "Microsoft develops enterprise cloud services (Azure), productivity software, and generative AI platforms."
  }
};

export const MOCK_STATEMENTS = {
  NVDA: {
    income_statement: [
      { period: "2026-Q3", revenue: 35082000000, gross_profit: 26162000000, operating_income: 21869000000, net_income: 19309000000, eps_diluted: 0.78 },
      { period: "2026-Q2", revenue: 30040000000, gross_profit: 22574000000, operating_income: 18642000000, net_income: 16599000000, eps_diluted: 0.67 },
      { period: "2026-Q1", revenue: 26044000000, gross_profit: 20406000000, operating_income: 16909000000, net_income: 14881000000, eps_diluted: 0.60 },
      { period: "2025-Q4", revenue: 22103000000, gross_profit: 16817000000, operating_income: 13615000000, net_income: 12285000000, eps_diluted: 0.49 }
    ],
    cash_flow: [
      { period: "2026-Q3", operating_cash_flow: 17629000000, capital_expenditures: 1800000000, free_cash_flow: 15829000000 },
      { period: "2026-Q2", operating_cash_flow: 14489000000, capital_expenditures: 1000000000, free_cash_flow: 13489000000 },
      { period: "2026-Q1", operating_cash_flow: 15343000000, capital_expenditures: 800000000, free_cash_flow: 14543000000 },
      { period: "2025-Q4", operating_cash_flow: 11499000000, capital_expenditures: 1100000000, free_cash_flow: 10399000000 }
    ],
    balance_sheet: [
      { period: "2026-Q3", cash_and_equivalents: 38487000000, total_debt: 8460000000, total_assets: 92450000000, total_liabilities: 27500000000, stockholders_equity: 64950000000 }
    ]
  }
};

export const MOCK_ESTIMATES = {
  NVDA: {
    symbol: "NVDA",
    next_earnings_date: "2027-02-24",
    consensus_eps: 0.84,
    consensus_revenue: 38100000000,
    analyst_ratings: { buy: 48, hold: 5, sell: 1 },
    target_price_mean: 172.50,
    target_price_high: 200.00,
    target_price_low: 125.00
  }
};

export const MOCK_MACRO = {
  "10y_yield": { name: "10-Year US Treasury Yield", value: 4.42, unit: "%", as_of: "2026-11-20" },
  "fed_funds_rate": { name: "Effective Federal Funds Rate", value: 4.58, unit: "%", as_of: "2026-11-20" },
  "cpi_yoy": { name: "Consumer Price Index (YoY)", value: 2.6, unit: "%", as_of: "2026-10-31" },
  "gdp_growth_qoq": { name: "Real GDP Growth (QoQ Ann)", value: 2.8, unit: "%", as_of: "2026-09-30" },
  "unemployment_rate": { name: "Unemployment Rate", value: 4.1, unit: "%", as_of: "2026-10-31" }
};

export const MOCK_NEWS = {
  NVDA: [
    { id: "n1", date: "2026-11-20", title: "NVIDIA Blackwell Architecture Accelerates Global Cloud Datacenter Deployments", publisher: "Financial Wire", sentiment: "positive" },
    { id: "n2", date: "2026-11-15", title: "Datacenter AI Infrastructure Spending Reaches New Record in Q3", publisher: "MarketWatch", sentiment: "positive" },
    { id: "n3", date: "2026-11-08", title: "Supply Chain Reports Point to Strong CoWoS Packaging Capacity Ramp", publisher: "Tech Digest", sentiment: "neutral" }
  ]
};
