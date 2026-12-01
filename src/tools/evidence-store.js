// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

/**
 * EvidenceStore tracks all retrieved data and derived calculations with unique, sequential IDs.
 * Enables reproducible citations [e1], [e2] and full audit trails.
 */
export class EvidenceStore {
  constructor() {
    this.records = new Map();
    this.counter = 0;
  }

  /**
   * Records a piece of data with provenance and returns an evidence record.
   * @param {object} item
   * @param {string} item.tool
   * @param {string} [item.subject]
   * @param {string} item.source
   * @param {object} item.payload
   * @param {string} [item.as_of]
   * @param {string} [item.summary]
   * @returns {object} EvidenceRecord with unique ID (e.g. e1)
   */
  record({ tool, subject, source, payload, as_of, summary }) {
    this.counter += 1;
    const id = `e${this.counter}`;
    const record = {
      id,
      tool,
      subject: subject || "Market Data",
      source: source || "Internal Recorded Evidence",
      as_of: as_of || new Date().toISOString().split("T")[0],
      summary: summary || `${tool} result for ${subject || "general"}`,
      payload,
      recorded_at: new Date().toISOString()
    };

    this.records.set(id, record);
    return record;
  }

  get(id) {
    return this.records.get(id);
  }

  list() {
    return Array.from(this.records.values());
  }

  /**
   * Resolves reference objects like { ref: "e1", path: "closes" } in tool arguments.
   */
  resolveReferences(obj) {
    if (!obj || typeof obj !== "object") return obj;

    if (obj.ref && typeof obj.ref === "string") {
      const rec = this.get(obj.ref);
      if (!rec) return obj;
      if (obj.path) {
        return obj.path.split(".").reduce((curr, key) => (curr ? curr[key] : undefined), rec.payload);
      }
      return rec.payload;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.resolveReferences(item));
    }

    const resolved = {};
    for (const [k, v] of Object.entries(obj)) {
      resolved[k] = this.resolveReferences(v);
    }
    return resolved;
  }
}
