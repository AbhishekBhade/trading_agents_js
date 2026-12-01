// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import fs from 'node:fs';
import path from 'node:path';

/**
 * Exports research answers and session transcripts to Markdown.
 */
export function exportReport(content, filename = `research_report_${Date.now()}.md`, targetDir = ".") {
  const fullPath = path.resolve(targetDir, filename);
  fs.writeFileSync(fullPath, content, "utf8");
  return fullPath;
}
