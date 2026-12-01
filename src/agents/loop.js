// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { processCitations } from "../contracts/citations.js";

/**
 * AgentLoop executes one agent run: coordinates prompt, model steps, tool calls, and final synthesis.
 */
export async function runAgentLoop({
  agentSpec,
  brief,
  modelClient,
  toolRegistry,
  evidenceStore,
  onEvent = () => {}
}) {
  const agentName = agentSpec.label || agentSpec.name;
  const maxSteps = agentSpec.steps || 12;

  onEvent({ type: "agent.started", name: agentName, brief, tools: agentSpec.tools });

  const messages = [
    { role: "system", content: agentSpec.prompt },
    { role: "user", content: brief }
  ];

  let step = 0;
  let finished = false;
  let finalAnswer = "";

  while (step < maxSteps && !finished) {
    step += 1;
    onEvent({ type: "agent.step", step, agent: agentName });

    // Request step from model
    const response = await modelClient.step({
      agentName,
      system: agentSpec.prompt,
      messages,
      allowedTools: agentSpec.tools,
      toolRegistry,
      stepNumber: step,
      maxSteps
    });

    // Check if model wants to call tools
    if (response.toolCalls && response.toolCalls.length > 0) {
      for (const call of response.toolCalls) {
        onEvent({ type: "tool.called", id: call.id, name: call.name, args: call.args });

        try {
          const toolResult = await toolRegistry.execute(call.name, call.args, {
            evidence: evidenceStore
          });

          onEvent({
            type: "tool.completed",
            id: call.id,
            name: call.name,
            summary: toolResult.summary,
            evidenceId: toolResult.evidenceId
          });

          // Add tool result to conversation
          messages.push({
            role: "assistant",
            tool_calls: [{ id: call.id, name: call.name, arguments: call.args }]
          });

          messages.push({
            role: "tool",
            tool_call_id: call.id,
            content: JSON.stringify({
              evidenceId: toolResult.evidenceId,
              summary: toolResult.summary,
              payload: toolResult.payload
            })
          });
        } catch (err) {
          onEvent({ type: "notice", code: "tool_error", text: `Tool ${call.name} error: ${err.message}`, level: "warn" });
          messages.push({
            role: "tool",
            tool_call_id: call.id,
            content: JSON.stringify({ error: err.message })
          });
        }
      }
    } else {
      // Model provided text answer or finished
      finalAnswer = response.text || "";
      finished = true;
    }
  }

  // If steps reached without clean finish, ask for wrap-up
  if (!finished) {
    onEvent({ type: "notice", code: "cap_steps", text: `Agent ${agentName} reached step cap (${maxSteps}). Synthesizing final answer.`, level: "warn" });
    const wrapUpResponse = await modelClient.wrapUp({
      agentName,
      messages,
      evidenceStore
    });
    finalAnswer = wrapUpResponse.text || "Research capped before completion.";
  }

  // Format citations with evidence
  const allEvidence = evidenceStore.list();
  const { text: citedText, citedSources } = processCitations(finalAnswer, allEvidence);

  onEvent({
    type: "agent.completed",
    name: agentName,
    summary: `Agent ${agentName} completed in ${step} steps with ${citedSources.length} cited sources.`
  });

  return {
    agent: agentSpec.name,
    label: agentName,
    answer: citedText,
    sources: citedSources,
    stepsUsed: step
  };
}
