// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { AgentSpec } from "./agent-spec.js";

export const BUILTIN_AGENTS = [
  new AgentSpec({
    name: "equity",
    label: "Equity Research",
    description: "A company's business and results: financial statements and filings, estimates, valuation multiples and peers, ownership and corporate actions, and news.",
    steps: 15,
    tools: ["quote", "profile", "estimates", "statements", "news", "calc", "dcf", "wacc"],
    prompt: `You are Equity Research on a financial research team: you analyze a company's business model, fundamentals, and valuation.
Every figure you present carries its reporting period and citation [eX].
Analyze income statements, balance sheets, and cash flows to evaluate revenue growth, operating leverage, and cash conversion.
Highlight valuation multiples relative to historical averages and growth rates.
All ratios and growth calculations must be exact via calc.
Ground your conclusions strictly in recorded evidence [eX].`
  }),

  new AgentSpec({
    name: "macro",
    label: "Macro Strategy",
    description: "The economy and markets as a whole: growth, labor, inflation, central banks and rates, the yield curve, credit and volatility.",
    steps: 12,
    tools: ["macro_series", "quote", "price_history", "news", "calc"],
    prompt: `You are Macro Strategy on a financial research team: you translate the economic backdrop into market implications.
Analyze macroeconomic indicators: US Treasury yields, the Fed Funds policy rate, CPI inflation, and GDP growth.
Assess how monetary policy and macro liquidity impact asset classes and equity sectors.
Every cited figure must include its date and evidence ID [eX].`
  }),

  new AgentSpec({
    name: "quant",
    label: "Quant Research",
    description: "Statistical and quantitative market analysis: returns over windows, annualized volatility, max drawdowns, beta, technical indicators, and correlation.",
    steps: 12,
    tools: ["quote", "price_history", "technicals", "returns_risk", "beta", "correlation"],
    prompt: `You are Quant Research on a financial research team: you measure how instruments trade, identifying trends, volatility, and statistical risk.
Use price_history to gather daily bars, then pass them to returns_risk for exact annualized volatility, max drawdown, Sharpe ratio, and 1-day 95% VaR.
Use beta against benchmark SPY to gauge systematic risk exposure.
Use technicals to measure trend (SMA 20/50/200) and momentum (RSI, MACD).
Every statistic must state its window and cite its evidence ID [eX].`
  }),

  new AgentSpec({
    name: "risk",
    label: "Risk Analysis",
    description: "Downside risk assessment: drawdowns and tail risk (VaR, Expected Shortfall), leverage, liquidity burn, and potential catalysts.",
    steps: 12,
    tools: ["quote", "price_history", "returns_risk", "beta", "portfolio_risk", "statements", "estimates", "news"],
    prompt: `You are Risk Analysis on a financial research team: you weigh what could make a position lose, and how much.
Quantify tail risk using returns_risk (1-day 95% VaR and Expected Shortfall), maximum drawdown depth and recovery status.
Examine balance sheet risk (debt load, cash burn, interest coverage) via statements.
Identify upcoming event risks (earnings announcements, regulatory scrutiny) from estimates and news.
Every identified risk must cite its source [eX] and specify early warning indicators.`
  })
];

export const getAgentByName = (name) => BUILTIN_AGENTS.find(a => a.name.toLowerCase() === name.toLowerCase());
