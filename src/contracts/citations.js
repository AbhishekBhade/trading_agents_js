// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

/**
 * Formats a single source line for display in the report bibliography.
 * @param {object} source
 * @param {number} index - 1-based index
 * @returns {string}
 */
export function formatSourceLine(source, index) {
  const parts = [];
  if (source.subject) parts.push(`${source.subject}`);
  if (source.source) parts.push(`via ${source.source}`);
  if (source.as_of) parts.push(`as of ${source.as_of}`);
  if (source.period) parts.push(`period ${source.period}`);
  if (source.id) parts.push(`[${source.id}]`);

  return `[${index}] ${parts.join(", ")}`;
}

/**
 * Replaces evidence references (like [e1], [e2]) with numbered citations [1], [2],
 * and extracts a deduplicated list of cited sources.
 * @param {string} text
 * @param {Array<object>} availableSources
 * @returns {{ text: string, citedSources: Array<object> }}
 */
export function processCitations(text, availableSources = []) {
  if (!text) return { text: "", citedSources: [] };

  const sourceMap = new Map();
  availableSources.forEach(s => {
    if (s.id) sourceMap.set(s.id, s);
  });

  const citationOrder = [];
  const idToNumber = new Map();

  // Match patterns like [e1], [e2], [ref:e3], etc.
  const regex = /\[(?:ref:)?(e\d+)\]/g;
  
  const formattedText = text.replace(regex, (match, evidenceId) => {
    if (!idToNumber.has(evidenceId)) {
      const num = citationOrder.length + 1;
      idToNumber.set(evidenceId, num);
      const source = sourceMap.get(evidenceId) || { id: evidenceId, source: "Recorded Evidence" };
      citationOrder.push(source);
    }
    return `[${idToNumber.get(evidenceId)}]`;
  });

  return {
    text: formattedText,
    citedSources: citationOrder
  };
}

/**
 * Appends an itemized sources section to an investment answer if sources exist.
 * @param {string} answer
 * @param {Array<object>} sources
 * @returns {string}
 */
export function appendSourcesAppendix(answer, sources) {
  if (!sources || sources.length === 0) return answer.trim();

  const formattedLines = sources.map((s, i) => formatSourceLine(s, i + 1));
  return `${answer.trim()}\n\n### Sources & Evidence\n${formattedLines.join("\n")}`;
}
