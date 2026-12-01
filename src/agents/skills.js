// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

export const BUILTIN_SKILLS = [
  {
    name: "company-snapshot",
    label: "Company Snapshot",
    group: "Companies",
    description: "A quick picture of one stock: price and recent move, valuation, consensus targets, next earnings date, and latest news.",
    instructions: "Gather quote, profile, estimates, and 90-day price_history. Compute returns_risk for volatility and drawdown. Present a balanced executive dashboard."
  },
  {
    name: "dcf-valuation",
    label: "DCF Valuation",
    group: "Valuation",
    description: "Intrinsic valuation via discounted cash flow with stated assumptions and a 2D sensitivity grid.",
    instructions: "Fetch profile and cash flow statement. Compute WACC via CAPM or discount rate. Run dcf model and present implied fair value with sensitivity grid."
  },
  {
    name: "earnings-preview",
    label: "Earnings Preview",
    group: "Companies",
    description: "What a company's upcoming earnings report needs to show: consensus, trend, momentum, and key expectations.",
    instructions: "Check estimates for date and consensus EPS/revenue. Examine prior statements for growth trajectory. Analyze technical momentum into the print."
  },
  {
    name: "earnings-review",
    label: "Earnings Review",
    group: "Companies",
    description: "Analysis of the latest filed quarterly results: revenue, operating margins, cash flow, and market reaction.",
    instructions: "Examine latest statements. Calculate YoY revenue growth and margin expansion via calc. Review news for commentary."
  },
  {
    name: "filing-review",
    label: "Filing Review",
    group: "Companies",
    description: "Deep dive into 10-K / 10-Q disclosures: MD&A and risk factors.",
    instructions: "Review filed statements and management notes. Identify key risks, debt covenants, and capital allocation."
  },
  {
    name: "full-analysis",
    label: "Full Equity Analysis",
    group: "Companies",
    description: "Comprehensive multi-agent research analysis combining Equity, Macro, Quant, and Risk into a unified view.",
    instructions: "Delegate research to Equity, Quant, Macro, and Risk specialists. Synthesize findings into an institutional investment report with numbered citations [eX] and rating (Buy, Overweight, Hold, Underweight, Sell)."
  },
  {
    name: "macro-outlook",
    label: "Macro Outlook",
    group: "Markets",
    description: "Macroeconomic assessment: yields, inflation, growth, Fed policy, and asset class implications.",
    instructions: "Query macro_series for 10Y Treasury, Fed Funds, CPI, and GDP. Analyze cross-asset impact on bonds and equities."
  },
  {
    name: "market-brief",
    label: "Market Brief",
    group: "Markets",
    description: "Daily market pulse across major indices (SPY, QQQ, TLT) and key macroeconomic drivers.",
    instructions: "Fetch quotes and price history for SPY, QQQ, and TLT. Summarize market breadth, volatility, and key headlines."
  },
  {
    name: "performance-comparison",
    label: "Performance Comparison",
    group: "Markets",
    description: "Comparative performance, beta, correlation, and risk metrics across multiple tickers.",
    instructions: "Gather price_history for target symbols. Compute returns_risk for each and correlation matrix across them."
  },
  {
    name: "portfolio-review",
    label: "Portfolio Review",
    group: "Risk",
    description: "Portfolio risk breakdown: total volatility, risk contributions, concentration, and diversification ratio.",
    instructions: "Take asset holdings with weights. Run portfolio_risk and identify top risk contributors."
  },
  {
    name: "relative-valuation",
    label: "Relative Valuation",
    group: "Valuation",
    description: "Multiple-based valuation (P/E, P/S, EV/EBITDA) against industry peers.",
    instructions: "Compare target profile and metrics against industry competitors and historical medians."
  },
  {
    name: "risk-assessment",
    label: "Risk Assessment",
    group: "Risk",
    description: "Exhaustive downside risk evaluation: VaR, Expected Shortfall, leverage, and early warning triggers.",
    instructions: "Run returns_risk for tail loss statistics. Check balance sheet debt and upcoming event catalysts."
  },
  {
    name: "scenario-analysis",
    label: "Scenario Analysis",
    group: "Valuation",
    description: "Bull, Base, and Bear scenario modeling for future price targets.",
    instructions: "Model three cases for revenue growth and operating margins. Discount each scenario to obtain probability-weighted expected return."
  },
  {
    name: "sector-review",
    label: "Sector Review",
    group: "Markets",
    description: "Sector dynamics, industry rotation, relative strength, and leading stocks.",
    instructions: "Examine sector performance and macro tailwinds/headwinds."
  },
  {
    name: "technical-analysis",
    label: "Technical Analysis",
    group: "Markets",
    description: "Multi-timeframe trend, momentum, support/resistance, and indicator analysis.",
    instructions: "Run technicals on price history. Evaluate moving average alignments, RSI conditions, and MACD momentum."
  },
  {
    name: "thesis-review",
    label: "Thesis Review",
    group: "Risk",
    description: "Devil's advocate challenge of an investment thesis.",
    instructions: "Identify the critical vulnerabilities, counter-arguments, and disconfirming evidence for a thesis."
  }
];

export const getSkillByName = (name) => BUILTIN_SKILLS.find(s => s.name.toLowerCase() === name.toLowerCase());
