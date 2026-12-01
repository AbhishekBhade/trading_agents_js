# TradingAgents-JS: Agentic Finance Research Architecture

> **Architected & Maintained by Abhishek Bhade**  
> *Towards Production-Grade Multi-Agent Financial Intelligence in Pure JavaScript (Node.js ESM)*

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Module](https://img.shields.io/badge/Module-ESM%20Pure%20JS-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
[![Tests](https://img.shields.io/badge/Tests-12%20Passing%20(100%25)-success?logo=checkmarx&logoColor=white)]()
[![Build](https://img.shields.io/badge/Build-Zero%20Compile%20%7C%20Zero%20Bun-blue)]()
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

---

## Executive Summary

**TradingAgents-JS** is an institutional-grade, multi-agent financial research framework engineered in modern JavaScript (ECMAScript Modules). It replicates and enhances the state-of-the-art **TradingAgents** agentic finance architecture, removing cumbersome build steps (TypeScript compilation, Bun dependencies) in favor of a lightning-fast, zero-overhead Node.js runtime.

### The Core Problem in Financial LLMs
Standard Language Models fail in production finance for three reasons:
1. **Hallucination of Numbers**: LLMs approximate math (e.g., calculating volatility, beta, or DCF discounting), leading to catastrophic errors.
2. **Stale or Missing Provenance**: Figures lack an audit trail, reporting period, or primary filing accession ID.
3. **Lack of Specialization**: A single prompt cannot effectively balance accounting statements, macroeconomic yield curves, quantitative indicators, and downside tail risk simultaneously.

### The TradingAgents-JS Solution
TradingAgents-JS decouples **cognitive planning** from **deterministic computation**:
- **Specialist Multi-Agent System**: Divides research into 4 segregated disciplines (**Equity Research**, **Macro Strategy**, **Quant Research**, and **Risk Analysis**).
- **Exact Compute Engine**: All financial metrics (volatility, drawdowns, 95% VaR, Sharpe, Sortino, CAPM Beta, DCF, WACC, RSI, MACD, Bollinger Bands) are computed by exact numerical algorithms.
- **Strict Evidence Store**: Every data point is tagged with an immutable evidence ID (`e1`, `e2`, ...), source, and timestamp.
- **Numbered Citation Synthesis**: Final reports cite evidence inline (`[1]`, `[2]`), culminating in an itemized bibliography.

---

## Architecture Overview

```
                                  [ User Inquiry ]
                                         │
                                         ▼
                         ┌───────────────────────────────┐
                         │   TradingAgentsEngine (Host)  │
                         └───────────────┬───────────────┘
                                         │
                         ┌───────────────▼───────────────┐
                         │     Delegation Manager        │
                         │    (Committee Orchestrator)   │
                         └───────────────┬───────────────┘
                                         │
           ┌───────────────┬─────────────┴─────────────┬───────────────┐
           ▼               ▼                           ▼               ▼
    ┌─────────────┐ ┌─────────────┐             ┌─────────────┐ ┌─────────────┐
    │   Equity    │ │    Quant    │             │    Macro    │ │    Risk     │
    │  Research   │ │  Research   │             │  Strategy   │ │  Analysis   │
    │  Specialist │ │  Specialist │             │  Specialist │ │  Specialist │
    └──────┬──────┘ └──────┬──────┘             └──────┬──────┘ └──────┬──────┘
           │               │                           │               │
           └───────────────┼───────────────────────────┼───────────────┘
                           │ Dispatches Calls
                           ▼
          ┌─────────────────────────────────────────────────┐
          │                  Tool Registry                  │
          ├────────────────────────┬────────────────────────┤
          │       Data Tools       │     Compute Tools      │
          │  quote, price_history, │  returns_risk, beta,   │
          │  statements, profile,  │  technicals, dcf, wacc,│
          │  estimates, macro, news│  portfolio_risk, calc  │
          └────────────────────────┴────────────────────────┘
                           │
                           ▼ Records All Raw Answers
          ┌─────────────────────────────────────────────────┐
          │            Central Evidence Store               │
          │    Unique IDs [e1], [e2]... + Audit Metadata    │
          └────────────────────────┬────────────────────────┘
                                   │
                                   ▼
          ┌─────────────────────────────────────────────────┐
          │     Institutional Report Synthesis & Rating     │
          │    Markdown + Numbered Citations + Sources      │
          └─────────────────────────────────────────────────┘
```

---

## The 4 Specialist Financial Agents

Each agent operates within its own bounded cognitive scope with designated tools and step limits:

| Agent Name | Label | Responsibilities & Focus | Designated Tools | Step Limit |
| :--- | :--- | :--- | :--- | :---: |
| **`equity`** | **Equity Research** | Income statements, balance sheets, cash flows, revenue growth, operating margins, analyst consensus estimates, valuation multiples, corporate actions, and DCF intrinsic valuation. | `quote`, `profile`, `estimates`, `statements`, `news`, `calc`, `dcf`, `wacc` | **15** |
| **`macro`** | **Macro Strategy** | Macroeconomic regime, 10-Year Treasury yields, Federal Funds policy rate, CPI inflation, Real GDP, unemployment, yield curve dynamics, and cross-asset impacts. | `macro_series`, `quote`, `price_history`, `news`, `calc` | **12** |
| **`quant`** | **Quant Research** | Statistical price behavior over historical windows (90d+), annualized volatility, maximum drawdown, Sharpe/Sortino ratios, CAPM Beta against SPY, RSI, MACD, and Bollinger Bands. | `quote`, `price_history`, `technicals`, `returns_risk`, `beta`, `correlation` | **12** |
| **`risk`** | **Risk Analysis** | Downside protection, historical 1-day 95% Value at Risk (VaR), 95% Expected Shortfall (CVaR), worst-case loss days, balance sheet leverage, debt service, and catalyst triggers. | `quote`, `price_history`, `returns_risk`, `beta`, `portfolio_risk`, `statements`, `estimates`, `news` | **12** |

---

## 16 Built-in Financial Skills & Research Playbooks

TradingAgents-JS includes structured research workflows for every common investment task:

1. **`company-snapshot`**: Rapid executive overview of a stock: live price, valuation ratios, consensus price target, next earnings date, 90-day volatility, and latest news.
2. **`dcf-valuation`**: Rigorous intrinsic valuation using a two-stage Discounted Cash Flow model with explicitly stated WACC and a 2D sensitivity table (Discount Rate vs. Perpetual Growth).
3. **`earnings-preview`**: Pre-earnings analysis evaluating consensus EPS/revenue targets, historical growth trends, and technical momentum entering the report.
4. **`earnings-review`**: Detailed breakdown of newly filed 10-Q results: revenue growth, gross/operating margin expansion, free cash flow conversion, and market reaction.
5. **`filing-review`**: In-depth analysis of 10-K and 10-Q management notes (MD&A), liquidity disclosures, debt covenants, and risk factors.
6. **`full-analysis`**: Master multi-agent investigation convening Equity, Quant, Macro, and Risk specialists, yielding an institutional report and rating (**Buy**, **Overweight**, **Hold**, **Underweight**, **Sell**).
7. **`macro-outlook`**: Macroeconomic regime evaluation analyzing Treasury yields, inflation indicators, central bank stance, and sectoral tailwinds.
8. **`market-brief`**: Daily market pulse tracking index performance (SPY, QQQ, TLT), breadth, cross-asset correlation, and headline drivers.
9. **`performance-comparison`**: Multi-asset comparison analyzing cumulative returns, annualized volatility, Beta, and Pearson correlation matrices.
10. **`portfolio-review`**: Multi-asset portfolio risk breakdown: total portfolio volatility, Marginal Contribution to Risk (MCR), concentration metrics, and Diversification Ratio.
11. **`relative-valuation`**: Peer comparison using trading multiples (P/E, forward P/E, Price/Sales, EV/EBITDA) against industry competitors.
12. **`risk-assessment`**: Tail risk evaluation: 1-day 95% VaR, 95% Expected Shortfall (CVaR), peak-to-trough recovery status, and balance sheet distress checks.
13. **`scenario-analysis`**: Multi-case modeling projecting Bull, Base, and Bear cases for cash flow, operating margins, and terminal exit multiples.
14. **`sector-review`**: Sector rotation analysis evaluating relative strength, valuation spreads, and macroeconomic sensitivity.
15. **`technical-analysis`**: Multi-timeframe trend analysis: 20/50/200-day SMA/EMA crossovers, 14-day Wilder's RSI, MACD histogram momentum, and Bollinger Band breakouts.
16. **`thesis-review`**: Devil's advocate challenge of an investment hypothesis, identifying critical counter-arguments, disconfirming data, and vulnerability vectors.

---

## Quantitative Mathematical Compute Engine

All financial computations are implemented in pure JavaScript with zero external native dependencies:

### 1. Risk & Return Models (`src/compute/risk.js`)
- **Annualized Volatility**:
  $$\sigma_{\text{ann}} = s \times \sqrt{252}$$
- **Historical 1-Day 95% Value at Risk (VaR)**:
  Non-parametric 5th percentile of historical daily returns over the analyzed window.
- **Historical 95% Expected Shortfall (CVaR)**:
  $$\text{ES}_{0.95} = \mathbb{E}[R \mid R \le \text{VaR}_{0.95}]$$
- **Max Drawdown & Recovery**:
  Tracks peak, trough depth percentage, and the date of recovery above the pre-trough peak.
- **Sharpe Ratio**:
  $$\text{Sharpe} = \frac{R_{\text{ann}} - R_f}{\sigma_{\text{ann}}}$$
- **Sortino Ratio**:
  Annualized excess return divided by downside deviation (semi-variance below risk-free rate).
- **Calmar Ratio**:
  Annualized return divided by maximum drawdown depth.
- **CAPM Beta & Jensen's Alpha**:
  $$\beta = \frac{\text{Cov}(R_i, R_m)}{\text{Var}(R_m)}, \quad \alpha = R_{i,\text{ann}} - (R_f + \beta (R_{m,\text{ann}} - R_f))$$

### 2. Technical Indicators (`src/compute/indicators.js`)
- **SMA & EMA**: Simple and Exponential Moving Averages with standard TA-Lib seeding conventions.
- **RSI (14)**: Wilder's Smoothed Relative Strength Index.
- **MACD (12, 26, 9)**: Fast EMA (12), Slow EMA (26), Signal Line (9), and Histogram.
- **Bollinger Bands**: 20-period SMA $\pm$ 2 standard deviations.
- **ATR (14)**: Average True Range tracking volatility expansion and contraction.

### 3. Valuation & Capital Cost Models (`src/compute/valuation.js`)
- **CAPM WACC**:
  $$\text{WACC} = \left(\frac{E}{V}\right) K_e + \left(\frac{D}{V}\right) K_d (1 - t)$$
- **Discounted Cash Flow (DCF)**:
  Explicit multi-stage projections + Gordon Growth terminal perpetuity:
  $$\text{Terminal Value} = \frac{\text{FCF}_n \times (1 + g)}{\text{WACC} - g}$$
- **2D Sensitivity Matrix**:
  Generates an automated grid of implied share prices across Discount Rates (WACC $\pm 1\%$) vs. Terminal Growth Rates ($g \pm 0.5\%$).

### 4. Portfolio & Optimization Models (`src/compute/portfolio.js`, `optimize.js`)
- **Portfolio Variance**:
  $$\sigma_p^2 = \mathbf{w}^T \mathbf{\Sigma} \mathbf{w}$$
- **Diversification Ratio**:
  Weighted average standalone volatility divided by total portfolio volatility.
- **Risk Parity Allocation**:
  Heuristic and numerical weights balancing risk contributions equally across holdings.

---

## Central Evidence Store & Auditability

Every piece of data gathered by any tool is assigned an immutable evidence record:

```json
{
  "id": "e1",
  "tool": "quote",
  "subject": "NVDA",
  "source": "Yahoo Finance Live / Offline Store",
  "as_of": "2026-11-20",
  "summary": "NVDA $158.57 (-1.88%) [Cap: $3450.0B]",
  "payload": { ... }
}
```

- **Reference Passing**: Downstream tools reference prior evidence without re-fetching: `{ "series": { "ref": "e1", "path": "closes" } }`.
- **Inline Citations**: The engine maps references to numbered citations (`[1]`, `[2]`).
- **Bibliography Generation**: An itemized Sources & Evidence table is appended to every research report.

---

## Installation & Setup

### Requirements
- **Node.js**: Version **>= 20.0.0** (Built and tested on Node **v24.14.1**).
- **npm**: Version **>= 9.0.0**.

### 1. Project Directory
The project is located at:
```bash
cd C:\Users\Abhishek\.gemini\antigravity\scratch\tradingagents-js
```

### 2. Install Dependencies (Optional)
TradingAgents-JS comes with built-in zero-dependency mathematical and offline simulation engines. If you wish to enable live Yahoo Finance querying:
```bash
npm install
```

---

## Comprehensive Usability Guide

### Mode 1: Instant Demonstration
To run a complete multi-agent investigation demonstrating Equity, Quant, Macro, and Risk coordination on NVIDIA (NVDA):
```bash
npm run demo
```
*Or directly via Node:*
```bash
node src/cli/main.js --demo
```

### Mode 2: Interactive Terminal REPL
Launch the full interactive command shell:
```bash
npm start
```
*Or:*
```bash
node src/cli/main.js
```

#### Interactive REPL Commands:
- **Direct Questions**:
  Type any financial query and press Enter:
  ```text
  tradingagents > Analyze Apple (AAPL) intrinsic valuation and technical momentum
  ```
- **` /agents `**: Display all 4 specialist agents, their tools, and descriptions.
- **` /skills `**: Display all 16 financial research skills and playbooks.
- **` /agent <name> `**: Direct queries to a specific specialist agent:
  ```text
  tradingagents > /agent quant
  [quant] > What is the 90-day volatility and RSI for MSFT?
  [quant] > /agent all
  tradingagents > Convenes full committee again
  ```
- **` /export `**: Export the last synthesized investment report directly to a Markdown (`.md`) file in your current directory.
- **` /clear `**: Clear the terminal screen.
- **` /help `**: Display the interactive command guide.
- **` /quit `** or **` /exit `**: Safely terminate the session.

### Mode 3: CLI & Headless Scripting
You can run one-off queries and integrate TradingAgents-JS into automated pipelines or shell scripts:

#### One-off Financial Query:
```bash
node src/cli/main.js --question "Analyze NVDA risk and valuation"
```

#### Target a Specific Specialist Agent:
```bash
node src/cli/main.js --agent quant --question "Calculate AAPL beta and drawdowns"
node src/cli/main.js --agent macro --question "What is the US Treasury yield curve signaling?"
```

#### JSONL Event Streaming (for Webhooks, GUIs, or Agent Pipelines):
```bash
node src/cli/main.js --question "Analyze MSFT" --format jsonl
```
Outputs enveloped JSON events in real-time (`turn.started`, `agent.started`, `tool.called`, `tool.completed`, `turn.completed`).

### Mode 4: Programmatic JavaScript / Node.js API
Import TradingAgents-JS directly into your own Node.js backend, microservice, or Express/Fastify server:

```javascript
import { TradingAgentsEngine } from "./src/engine/engine.js";

const engine = new TradingAgentsEngine();

// 1. One-shot Execution
const report = await engine.ask("Is Tesla (TSLA) overvalued based on DCF fundamentals?");
console.log(report.answer);
console.log("Sources cited:", report.sources.length);

// 2. Real-time Event Streaming
for await (const envelope of engine.askStream("Analyze NVDA")) {
  const { event } = envelope;
  if (event.type === "agent.started") {
    console.log(`Specialist active: ${event.name}`);
  } else if (event.type === "turn.completed") {
    console.log("Completed report:", event.answer);
  }
}
```

#### Using the Quantitative Compute Library Independently:
```javascript
import { computeRisk, computeDcf, computeTechnicals } from "./src/compute/index.js";

// Run exact DCF model
const valuation = computeDcf({
  base_fcf: 50000000000,
  stages: [{ years: 5, growth_pct: 15 }],
  terminal_growth_pct: 2.5,
  discount_pct: 9.0,
  shares: 24500000000,
  current_price: 145.0
});
console.log("Implied Share Price:", valuation.implied_price_per_share);
console.log("Enterprise Value:", valuation.enterprise_value);
```

---

## Automated Test Suite

TradingAgents-JS includes an automated test suite executed via Node's native test runner (`node:test`):

```bash
npm test
```
*Or directly:*
```bash
node --test tests/**/*.test.js
```

### Test Suite Coverage:
- `tests/compute-risk.test.js`: Volatility, 95% 1-day VaR, Expected Shortfall, Drawdowns, Sharpe, Sortino, Beta, Correlation.
- `tests/compute-indicators.test.js`: SMA, EMA, RSI 14, MACD line & signal, Bollinger Bands, Technical snapshot.
- `tests/compute-valuation.test.js`: WACC calculator, CAPM cost of equity, DCF enterprise value, 2D sensitivity table.
- `tests/evidence-store.test.js`: Sequential evidence ID incrementation, provenance preservation, reference path resolution.
- `tests/tools-registry.test.js`: Tool execution, argument passing, and automated evidence recording.
- `tests/agent-loop.test.js`: Cognitive agent loop, step cap enforcement, and inline citation formatting.
- `tests/engine-delegation.test.js`: End-to-end multi-agent committee delegation and final report synthesis.

---

## Project Structure

```
tradingagents-js/
├── bin/
│   └── tradingagents.js           # CLI global binary executable
├── package.json                   # Node ESM configuration ("type": "module")
├── README.md                      # Comprehensive documentation
├── src/
│   ├── agents/
│   │   ├── agent-spec.js          # Agent specification model
│   │   ├── builtin.js             # 4 Built-in specialists (Equity, Macro, Quant, Risk)
│   │   ├── loop.js                # Cognitive execution loop with step bounds
│   │   ├── skills.js              # 16 Financial research playbooks
│   │   └── index.js
│   ├── cli/
│   │   ├── export.js              # Markdown report exporter
│   │   ├── main.js                # CLI command dispatcher & flag parser
│   │   └── repl.js                # Interactive terminal REPL with slash commands
│   ├── compute/
│   │   ├── correlation.js         # Pairwise Pearson correlation matrix
│   │   ├── expression.js          # Safe financial arithmetic evaluator
│   │   ├── indicators.js          # SMA, EMA, RSI, MACD, Bollinger Bands, ATR
│   │   ├── optimize.js            # Minimum Variance, Risk Parity allocations
│   │   ├── portfolio.js           # Portfolio risk, covariance, diversification ratio
│   │   ├── risk.js                # Volatility, VaR, CVaR, Drawdown, Sharpe, Sortino, Beta
│   │   ├── series.js              # Series alignment and returns math
│   │   ├── valuation.js           # Two-stage DCF, sensitivity grid, CAPM WACC
│   │   └── index.js
│   ├── contracts/
│   │   ├── citations.js           # Inline citation processor & bibliography formatter
│   │   ├── constants.js           # Limits, thresholds, notice codes
│   │   ├── events.js              # Enveloped event factory
│   │   └── index.js
│   ├── data/
│   │   ├── capabilities.js        # Standard data provider contracts
│   │   ├── offline-mock.js        # High-fidelity offline financial dataset
│   │   ├── provider-registry.js   # Live/offline data dispatcher & fallback
│   │   ├── yahoo.js               # Yahoo Finance live data provider
│   │   └── index.js
│   ├── engine/
│   │   ├── delegation.js          # Multi-agent committee coordinator
│   │   ├── engine.js              # Session and turn lifecycle runner
│   │   └── index.js
│   ├── models/
│   │   ├── client.js              # Universal LLM client interface
│   │   ├── simulator.js           # Deterministic hedge fund analyst simulator
│   │   └── index.js
│   └── tools/
│       ├── compute-tools.js       # Mathematical calculation tools
│       ├── data-tools.js          # Financial retrieval tools
│       ├── evidence-store.js      # Central evidence repository
│       ├── registry.js            # Tool registry & permission manager
│       ├── tool.js                # Base tool definition
│       └── index.js
└── tests/
    ├── agent-loop.test.js
    ├── compute-indicators.test.js
    ├── compute-risk.test.js
    ├── compute-valuation.test.js
    ├── engine-delegation.test.js
    ├── evidence-store.test.js
    └── tools-registry.test.js
```

---

## Author & Credits

- **Architect & Author**: **Abhishek Bhade**
- **Original Research & Inspiration**: Tauric Research & TradingAgents arXiv:2412.20138 ("TradingAgents: Multi-agents LLM financial trading framework").
- **Language & Runtime**: Modern JavaScript (Node.js ESM).

---

## License

This project is licensed under the **Apache-2.0 License**. See the [LICENSE](LICENSE) file for complete terms.
