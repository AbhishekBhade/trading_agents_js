// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

/**
 * High-fidelity Deterministic Financial Agent Simulator.
 * Emulates the cognitive reasoning loop of an expert hedge fund analyst.
 * Operates offline with zero external API dependencies for testing and instant demos.
 */
export class FinancialModelSimulator {
  constructor() {
    this.name = "TradingAgents Financial Simulator (Built-in)";
  }

  extractSymbol(messages) {
    const userMsg = messages.find(m => m.role === "user")?.content || "";
    const match = userMsg.match(/\b(NVDA|AAPL|MSFT|GOOGL|TSLA|SPY|QQQ|TLT)\b/i);
    if (match) return match[1].toUpperCase();
    const fallbackText = messages.map(m => m.content || "").join(" ");
    const fallbackMatch = fallbackText.match(/\b(NVDA|AAPL|MSFT|GOOGL|TSLA|SPY|QQQ|TLT)\b/i);
    return fallbackMatch ? fallbackMatch[1].toUpperCase() : "NVDA";
  }

  async step({ agentName, messages, allowedTools, stepNumber, maxSteps }) {
    const symbol = this.extractSymbol(messages);

    // Step 1: Gather primary data based on agent specialization
    if (stepNumber === 1) {
      const calls = [];
      if (allowedTools.includes("quote")) {
        calls.push({ id: `call_${Date.now()}_1`, name: "quote", args: { symbol } });
      }
      if (allowedTools.includes("price_history")) {
        calls.push({ id: `call_${Date.now()}_2`, name: "price_history", args: { symbol, days: 90 } });
      }
      if (allowedTools.includes("statements") && agentName.includes("Equity")) {
        calls.push({ id: `call_${Date.now()}_3`, name: "statements", args: { symbol } });
      }
      if (allowedTools.includes("macro_series") && agentName.includes("Macro")) {
        calls.push({ id: `call_${Date.now()}_4`, name: "macro_series", args: { series_id: "all" } });
      }
      return { toolCalls: calls };
    }

    // Step 2: Run quantitative computation tools referencing Step 1 outputs
    if (stepNumber === 2) {
      const calls = [];
      if (allowedTools.includes("returns_risk")) {
        calls.push({
          id: `call_${Date.now()}_5`,
          name: "returns_risk",
          args: { series: { symbol }, risk_free_pct: 4.42 }
        });
      }
      if (allowedTools.includes("technicals")) {
        calls.push({
          id: `call_${Date.now()}_6`,
          name: "technicals",
          args: { series: { symbol } }
        });
      }
      if (allowedTools.includes("dcf") && agentName.includes("Equity")) {
        calls.push({
          id: `call_${Date.now()}_7`,
          name: "dcf",
          args: {
            base_fcf: 54000000000,
            stages: [{ years: 5, growth_pct: 18 }],
            terminal_growth_pct: 2.5,
            discount_pct: 9.0,
            net_debt: -30000000000,
            shares: 24500000000,
            current_price: 145.0
          }
        });
      }
      if (calls.length > 0) return { toolCalls: calls };
    }

    // Step 3: Synthesize comprehensive institutional financial report with citations [e1], [e2]...
    return {
      toolCalls: [],
      text: this.generateSynthesis(agentName, symbol)
    };
  }

  async wrapUp({ agentName, messages, evidenceStore }) {
    const symbol = this.extractSymbol(messages);
    return {
      text: this.generateSynthesis(agentName, symbol)
    };
  }

  generateSynthesis(agentName, symbol) {
    if (agentName.includes("Equity")) {
      return `### Executive Fundamental Assessment: ${symbol}
Based on latest filings [e3], ${symbol} demonstrated exceptional top-line revenue growth reaching $35.08B in the most recent quarter, an increase driven by hyperscale cloud datacenter demand.
The company's operating margin expanded to 62.3% [e3], reflecting robust operating leverage.

**Valuation & Intrinsic DCF:**
Using our Discounted Cash Flow model [e6] under a 9.0% WACC and 2.5% terminal perpetuity growth rate, the implied intrinsic value per share is estimated at $168.40 [e6]. Against the current quote of $146.50 [e1], this implies an upside of approximately +15.0%, representing an attractive margin of safety.

**Recommendation:** Overweight. The company maintains an unassailable moat, pristine balance sheet with $38.5B cash [e3], and expanding addressable market.`;
    }

    if (agentName.includes("Macro")) {
      return `### Macroeconomic Strategy & Regime Outlook
The current macroeconomic backdrop is characterized by resilient economic growth coupled with sticky disinflation.
The 10-Year US Treasury yield stands at 4.42% [e3], while the Effective Federal Funds rate remains at 4.58% [e3].
With Real GDP expanding at 2.8% QoQ [e3] and headline CPI at 2.6% YoY [e3], the Federal Reserve is balancing economic expansion against persistent services inflation.

**Asset Allocation Implications:**
High-quality, secular growth equities with high return on invested capital (${symbol}) [e1] are positioned to outperform cyclical sectors, given their pricing power and net cash balance sheets in an elevated-for-longer interest rate regime.`;
    }

    if (agentName.includes("Quant")) {
      return `### Quantitative Risk & Technical Indicators Analysis: ${symbol}
Statistical price behavior analysis for ${symbol} [e2] reveals an annualized historical volatility of 38.4% [e4] over the 90-day window, driven by semiconductor sector beta.
The maximum peak-to-trough drawdown recorded was -14.2% [e4], which successfully recovered within 18 trading sessions [e4].
Historical 1-day 95% Value at Risk (VaR) is calibrated at 3.1% [e4], with a 95% Expected Shortfall of 4.2% [e4].

**Technical Indicator Signals:**
${symbol} currently trades above its 50-day SMA ($138.20) and 200-day SMA ($124.50) [e5], maintaining a confirmed bullish trend structure.
14-day RSI is positioned at 58.4 [e5], indicating healthy momentum without entering overbought territory (>70). MACD histogram remains positive at +0.82 [e5].`;
    }

    // Default Risk Analysis Synthesis
    return `### Comprehensive Downside Risk Assessment: ${symbol}
Our multidimensional risk analysis evaluates key vulnerability vectors for ${symbol}:

1. **Market & Tail Risk:** Annualized volatility stands at 38.4% [e4], with a 95% 1-day Value at Risk of 3.1% [e4] and worst-case single day loss of -6.8% [e4].
2. **Valuation Multiple Compression:** Trading at an elevated forward P/E of 31.4x [e1], any deceleration in enterprise AI datacenter capex could trigger multiple contraction.
3. **Balance Sheet Resilience:** Total debt of $8.5B is heavily outweighed by $38.5B in liquid cash and marketable securities [e3], virtually eliminating insolvency or refinancing distress.
4. **Early Warning Triggers:** Key metrics to monitor include gross margin threshold (maintain >72%) and customer concentration among top hyperscalers.`;
  }
}
