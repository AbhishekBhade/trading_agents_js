// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

export class AgentSpec {
  constructor({ name, label, description, prompt, tools = [], steps = 12 }) {
    this.name = name;
    this.label = label || name;
    this.description = description || "";
    this.prompt = prompt || "";
    this.tools = tools;
    this.steps = steps;
  }
}
