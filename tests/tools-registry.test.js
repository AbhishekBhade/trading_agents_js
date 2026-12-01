import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultToolRegistry } from '../src/tools/registry.js';
import { EvidenceStore } from '../src/tools/evidence-store.js';

test('ToolRegistry executes tools and writes to EvidenceStore', async () => {
  const evidence = new EvidenceStore();

  const quoteResult = await defaultToolRegistry.execute("quote", { symbol: "NVDA" }, { evidence });
  assert.ok(quoteResult.payload.price > 0);
  assert.equal(quoteResult.evidenceId, "e1");

  const calcResult = await defaultToolRegistry.execute("calc", { expression: "(150 - 100) / 100 * 100" }, { evidence });
  assert.equal(calcResult.payload.result, 50);
  assert.equal(calcResult.evidenceId, "e2");
});
