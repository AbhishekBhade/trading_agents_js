// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { TradingAgentsEngine } from "../engine/engine.js";
import { startRepl } from "./repl.js";

async function main() {
  const args = process.argv.slice(2);

  let question = null;
  let agent = null;
  let format = "answer";
  let demo = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--question" || args[i] === "-q") {
      question = args[++i];
    } else if (args[i] === "--agent" || args[i] === "-a") {
      agent = args[++i];
    } else if (args[i] === "--format" || args[i] === "-f") {
      format = args[++i];
    } else if (args[i] === "--demo" || args[i] === "-d") {
      demo = true;
    } else if (args[i] === "--help" || args[i] === "-h") {
      console.log(`
TradingAgents: Towards Agentic Finance Research in JavaScript

Usage:
  node src/cli/main.js [options]

Options:
  --question, -q <text>   Ask a one-off financial research question
  --agent, -a <name>      Target a specific specialist (equity, macro, quant, risk)
  --format, -f <format>   Output format: 'answer' (default) or 'jsonl'
  --demo, -d              Run an end-to-end multi-agent demonstration on NVDA
  --help, -h              Display this help message
`);
      process.exit(0);
    }
  }

  if (demo) {
    question = "Analyze NVIDIA (NVDA): evaluate fundamentals, valuation, technical trends, and downside risk.";
    console.log("\n[TradingAgents Demo Mode Activated]");
    console.log(`Inquiry: "${question}"\n`);
  }

  if (question) {
    const engine = new TradingAgentsEngine();
    if (format === "jsonl") {
      for await (const envelope of engine.askStream(question, { agent })) {
        console.log(JSON.stringify(envelope));
      }
    } else {
      for await (const envelope of engine.askStream(question, { agent })) {
        const ev = envelope.event;
        if (ev.type === "agent.started") {
          console.log(`[+] Specialist Active: ${ev.name}`);
        } else if (ev.type === "tool.completed") {
          console.log(`    [${ev.evidenceId || "Data"}]: ${ev.summary}`);
        } else if (ev.type === "turn.completed") {
          console.log("\n" + ev.answer + "\n");
        }
      }
    }
    process.exit(0);
  }

  // If no arguments, launch interactive terminal REPL
  await startRepl();
}

main().catch(err => {
  console.error("Fatal Error:", err);
  process.exit(1);
});
