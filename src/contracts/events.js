// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { EVENT_SCHEMA_VERSION } from "./constants.js";

/**
 * Creates an enveloped event for recording and streaming.
 * @param {object} params
 * @param {string} params.session
 * @param {number} params.seq
 * @param {string} [params.turn]
 * @param {string} [params.agent]
 * @param {string} [params.parent]
 * @param {object} params.event
 * @returns {object}
 */
export function createEnvelope({ session, seq, turn, agent, parent, event }) {
  return {
    version: EVENT_SCHEMA_VERSION,
    session,
    seq,
    time: new Date().toISOString(),
    turn,
    agent,
    parent,
    event
  };
}

/**
 * Creates a standard event payload.
 */
export const Events = {
  turnStarted: (question, mode = "auto") => ({ type: "turn.started", question, mode }),
  turnCompleted: (answer, sources = [], status = "completed") => ({
    type: "turn.completed",
    answer,
    sources,
    status
  }),
  agentStarted: (name, brief, role) => ({ type: "agent.started", name, brief, role }),
  agentStep: (step, agent) => ({ type: "agent.step", step, agent }),
  agentCompleted: (name, summary, status = "completed") => ({
    type: "agent.completed",
    name,
    summary,
    status
  }),
  toolCalled: (id, name, args) => ({ type: "tool.called", id, name, args }),
  toolCompleted: (id, name, summary, evidenceId) => ({
    type: "tool.completed",
    id,
    name,
    summary,
    evidenceId
  }),
  notice: (code, text, level = "info") => ({ type: "notice", code, text, level }),
  planUpdated: (plan) => ({ type: "plan.updated", plan })
};
