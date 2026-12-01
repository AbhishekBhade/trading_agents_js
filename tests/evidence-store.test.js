import test from 'node:test';
import assert from 'node:assert/strict';
import { EvidenceStore } from '../src/tools/evidence-store.js';

test('EvidenceStore increments IDs and stores provenance', () => {
  const store = new EvidenceStore();

  const r1 = store.record({
    tool: "quote",
    subject: "NVDA",
    source: "Yahoo Finance",
    payload: { price: 145.50 }
  });

  const r2 = store.record({
    tool: "returns_risk",
    subject: "NVDA",
    source: "Quantitative Risk Model",
    payload: { vol: 35.2 }
  });

  assert.equal(r1.id, "e1");
  assert.equal(r2.id, "e2");
  assert.equal(store.get("e1").payload.price, 145.50);
  assert.equal(store.list().length, 2);
});

test('EvidenceStore resolves reference objects', () => {
  const store = new EvidenceStore();
  store.record({
    tool: "price_history",
    payload: { closes: [100, 105, 110], symbol: "NVDA" }
  });

  const resolved = store.resolveReferences({
    data: { ref: "e1", path: "closes" },
    sym: { ref: "e1", path: "symbol" }
  });

  assert.deepEqual(resolved.data, [100, 105, 110]);
  assert.equal(resolved.sym, "NVDA");
});
