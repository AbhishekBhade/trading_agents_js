import test from 'node:test';
import assert from 'node:assert/strict';
import { TradingAgentsEngine } from '../src/engine/engine.js';

test('TradingAgentsEngine runs full multi-agent committee and returns cited report', async () => {
  const engine = new TradingAgentsEngine();
  const turn = await engine.ask("Analyze NVIDIA (NVDA) for long-term investment");

  assert.equal(turn.status, "completed");
  assert.ok(turn.answer.includes("Fundamental Equity Research"));
  assert.ok(turn.answer.includes("Quantitative & Technical Profile"));
  assert.ok(turn.answer.includes("Macroeconomic Backdrop"));
  assert.ok(turn.answer.includes("Downside Risk Analysis"));
  assert.ok(turn.answer.includes("Sources & Evidence"));
  assert.ok(turn.sources.length >= 4);
});
