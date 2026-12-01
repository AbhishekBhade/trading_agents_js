// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

/**
 * Base Tool Definition
 */
export class Tool {
  constructor(spec) {
    this.name = spec.name;
    this.description = spec.description;
    this.kind = spec.kind || "data"; // "data" | "compute" | "control"
    this.parameters = spec.parameters || {};
    this.runFn = spec.run;
    this.labelFn = spec.label || ((args) => `${this.name}(${JSON.stringify(args)})`);
  }

  async execute(input, context = {}) {
    return await this.runFn(input, context);
  }

  getLabel(input, result) {
    return this.labelFn(input, result);
  }
}

export function defineTool(spec) {
  return new Tool(spec);
}
