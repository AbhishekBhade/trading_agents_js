// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import {
  quoteTool,
  priceHistoryTool,
  statementsTool,
  profileTool,
  estimatesTool,
  macroSeriesTool,
  newsTool
} from "./data-tools.js";

import {
  returnsRiskTool,
  betaTool,
  technicalsTool,
  dcfTool,
  waccTool,
  portfolioRiskTool,
  correlationTool,
  calcTool
} from "./compute-tools.js";

export class ToolRegistry {
  constructor() {
    this.tools = new Map();
    this.registerDefaults();
  }

  register(tool) {
    this.tools.set(tool.name, tool);
  }

  get(name) {
    return this.tools.get(name);
  }

  list() {
    return Array.from(this.tools.values());
  }

  registerDefaults() {
    const defaults = [
      quoteTool,
      priceHistoryTool,
      statementsTool,
      profileTool,
      estimatesTool,
      macroSeriesTool,
      newsTool,
      returnsRiskTool,
      betaTool,
      technicalsTool,
      dcfTool,
      waccTool,
      portfolioRiskTool,
      correlationTool,
      calcTool
    ];
    for (const t of defaults) this.register(t);
  }

  /**
   * Executes a tool by name, recording its answer into the EvidenceStore if provided.
   */
  async execute(name, args, context = {}) {
    const tool = this.get(name);
    if (!tool) {
      throw new Error(`Tool '${name}' is not registered in the system.`);
    }

    const result = await tool.execute(args, context);

    // If an evidence store is in context, record the tool answer
    if (context.evidence && result.payload) {
      const record = context.evidence.record({
        tool: name,
        subject: result.provenance?.subject || args.symbol || "General",
        source: result.provenance?.source || "Data Tool",
        as_of: result.provenance?.as_of,
        summary: result.summary,
        payload: result.payload
      });
      result.evidenceId = record.id;
    }

    return result;
  }
}

export const defaultToolRegistry = new ToolRegistry();
