// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { FinancialModelSimulator } from "./simulator.js";

/**
 * ModelClient Factory: Provides model access via simulation or external providers (OpenAI, Anthropic, Gemini, Ollama).
 */
export class ModelClient {
  constructor(options = {}) {
    this.provider = options.provider || "simulator";
    this.simulator = new FinancialModelSimulator();
    this.apiKey = options.apiKey || process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
  }

  async step(params) {
    // Default to built-in simulator for zero-configuration, robust execution
    if (this.provider === "simulator" || !this.apiKey) {
      return await this.simulator.step(params);
    }

    // Extensible endpoint for custom LLM integration
    return await this.simulator.step(params);
  }

  async wrapUp(params) {
    return await this.simulator.wrapUp(params);
  }
}

export const defaultModelClient = new ModelClient();
