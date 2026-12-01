import test from 'node:test';
import assert from 'node:assert/strict';
import { getAgentByName } from '../src/agents/builtin.js';
import { runAgentLoop } from '../src/agents/loop.js';
import { defaultModelClient } from '../src/models/client.js';
import { defaultToolRegistry } from '../src/tools/registry.js';
import { EvidenceStore } from '../src/tools/evidence-store.js';

test('runAgentLoop runs specialist agent and creates cited response', async () => {
  const spec = getAgentByName("equity");
  const evidenceStore = new EvidenceStore();
  const events = [];

  const result = await runAgentLoop({
    agentSpec: spec,
    brief: "Analyze NVDA fundamentals",
    modelClient: defaultModelClient,
    toolRegistry: defaultToolRegistry,
    evidenceStore,
    onEvent: (e) => events.push(e)
  });

  assert.equal(result.agent, "equity");
  assert.ok(result.answer.length > 50);
  assert.ok(result.stepsUsed > 0);
  assert.ok(events.some(e => e.type === "agent.started"));
  assert.ok(events.some(e => e.type === "agent.completed"));
});
