// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { EvidenceStore } from "../tools/evidence-store.js";
import { defaultToolRegistry } from "../tools/registry.js";
import { defaultModelClient } from "../models/client.js";
import { DelegationManager } from "./delegation.js";
import { createEnvelope, Events } from "../contracts/events.js";

/**
 * Main Financial Agent Engine.
 * Manages sessions, questions, turns, and event envelope streams.
 */
export class TradingAgentsEngine {
  constructor(options = {}) {
    this.toolRegistry = options.toolRegistry || defaultToolRegistry;
    this.modelClient = options.modelClient || defaultModelClient;
    this.session = options.session || `session_${Date.now()}`;
    this.seq = 0;
  }

  /**
   * Executes a turn for a financial inquiry.
   * @param {string} question
   * @param {object} [options]
   * @returns {AsyncGenerator<object>} Enveloped events
   */
  async *askStream(question, options = {}) {
    const evidenceStore = new EvidenceStore();
    const eventQueue = [];
    let resolveTurn;
    const outcomePromise = new Promise(res => { resolveTurn = res; });

    const emit = (event) => {
      this.seq += 1;
      const envelope = createEnvelope({
        session: this.session,
        seq: this.seq,
        turn: `turn_${Date.now()}`,
        agent: event.agent || "Orchestrator",
        event
      });
      eventQueue.push(envelope);
    };

    emit(Events.turnStarted(question, options.mode || "auto"));

    const delegation = new DelegationManager({
      modelClient: this.modelClient,
      toolRegistry: this.toolRegistry,
      evidenceStore,
      onEvent: emit
    });

    // Start background execution
    (async () => {
      try {
        let result;
        if (options.agent) {
          // Specific agent requested
          const specialist = await delegation.runSpecialist(options.agent, question);
          result = { answer: specialist.answer, sources: specialist.sources };
        } else {
          // Full multi-agent research committee
          result = await delegation.runCommittee(question);
        }

        emit(Events.turnCompleted(result.answer, result.sources, "completed"));
        resolveTurn({ status: "completed", answer: result.answer, sources: result.sources });
      } catch (err) {
        emit(Events.notice("turn_error", err.message, "error"));
        emit(Events.turnCompleted(err.message, [], "failed"));
        resolveTurn({ status: "failed", error: err });
      }
    })();

    // Stream envelopes as they arrive
    let done = false;
    outcomePromise.then(() => { done = true; });

    while (!done || eventQueue.length > 0) {
      if (eventQueue.length > 0) {
        yield eventQueue.shift();
      } else {
        await new Promise(r => setTimeout(r, 20));
      }
    }

    return await outcomePromise;
  }

  /**
   * One-shot question answering method.
   */
  async ask(question, options = {}) {
    let finalAnswer = "";
    let finalSources = [];
    let status = "completed";

    for await (const envelope of this.askStream(question, options)) {
      if (envelope.event.type === "turn.completed") {
        finalAnswer = envelope.event.answer;
        finalSources = envelope.event.sources;
        status = envelope.event.status;
      }
    }

    return { status, answer: finalAnswer, sources: finalSources };
  }
}
