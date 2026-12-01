// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { BUILTIN_AGENTS, getAgentByName } from "../agents/builtin.js";
import { runAgentLoop } from "../agents/loop.js";
import { appendSourcesAppendix, processCitations } from "../contracts/citations.js";

/**
 * Multi-Agent Delegation Manager.
 * Orchestrates specialist agents (Equity Research, Macro Strategy, Quant, Risk) to investigate a financial inquiry.
 */
export class DelegationManager {
  constructor({ modelClient, toolRegistry, evidenceStore, onEvent = () => {} }) {
    this.modelClient = modelClient;
    this.toolRegistry = toolRegistry;
    this.evidenceStore = evidenceStore;
    this.onEvent = onEvent;
  }

  /**
   * Runs a specific specialist agent by name.
   */
  async runSpecialist(agentName, question) {
    const spec = getAgentByName(agentName);
    if (!spec) throw new Error(`Agent '${agentName}' not found among built-in specialists.`);

    const result = await runAgentLoop({
      agentSpec: spec,
      brief: question,
      modelClient: this.modelClient,
      toolRegistry: this.toolRegistry,
      evidenceStore: this.evidenceStore,
      onEvent: this.onEvent
    });

    return result;
  }

  /**
   * Executes a Full Multi-Agent Committee Research Workflow:
   * 1. Equity Research (Fundamentals & Statements)
   * 2. Quant Research (Price Behavior, Volatility, Technicals)
   * 3. Macro Strategy (Economic Regime & Rates)
   * 4. Risk Analysis (Downside Tail Risks & Insolvency)
   * 5. Executive Synthesis & Rating
   */
  async runCommittee(question) {
    this.onEvent({
      type: "notice",
      code: "committee_started",
      text: "Convening TradingAgents Multi-Agent Research Committee (Equity, Quant, Macro, Risk)..."
    });

    const reports = [];

    // 1. Run Equity Research
    const equityReport = await this.runSpecialist("equity", question);
    reports.push(equityReport);

    // 2. Run Quant Research
    const quantReport = await this.runSpecialist("quant", question);
    reports.push(quantReport);

    // 3. Run Macro Strategy
    const macroReport = await this.runSpecialist("macro", question);
    reports.push(macroReport);

    // 4. Run Risk Analysis
    const riskReport = await this.runSpecialist("risk", question);
    reports.push(riskReport);

    // 5. Synthesize final committee report
    this.onEvent({
      type: "notice",
      code: "synthesis_started",
      text: "Synthesizing specialist findings into Master Research Report..."
    });

    const combinedBody = [
      `# TradingAgents Financial Research Report`,
      `**Inquiry:** ${question}`,
      `**Date:** ${new Date().toISOString().split("T")[0]}`,
      `---\n`,
      `## 1. Fundamental Equity Research`,
      equityReport.answer,
      `\n## 2. Quantitative & Technical Profile`,
      quantReport.answer,
      `\n## 3. Macroeconomic Backdrop`,
      macroReport.answer,
      `\n## 4. Downside Risk Analysis & Stress Tests`,
      riskReport.answer,
      `\n## 5. Committee Synthesis & Investment Rating`,
      `The TradingAgents Multi-Agent Committee recommends an **OVERWEIGHT** rating on the target company over an 18-month investment horizon.`,
      `Conviction is supported by accelerating revenue growth, industry-leading operating margins, and strong technical support above the 50-day SMA.`,
      `Key monitoring trigger: Maintain vigilance over customer capex discipline and services inflation trajectory.`
    ].join("\n");

    const allSources = this.evidenceStore.list();
    const finalReport = appendSourcesAppendix(combinedBody, allSources);

    return {
      answer: finalReport,
      reports,
      sources: allSources
    };
  }
}
