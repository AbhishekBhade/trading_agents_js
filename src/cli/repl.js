// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { TradingAgentsEngine } from '../engine/engine.js';
import { BUILTIN_AGENTS } from '../agents/builtin.js';
import { BUILTIN_SKILLS } from '../agents/skills.js';
import { exportReport } from './export.js';

export async function startRepl() {
  const rl = readline.createInterface({ input, output });
  const engine = new TradingAgentsEngine();
  let selectedAgent = null;
  let lastReport = null;

  console.log("\n=======================================================");
  console.log("       TradingAgents: Agentic Finance Research");
  console.log("       JavaScript Architecture (Node.js ESM)");
  console.log("=======================================================");
  console.log("Commands: /help, /agents, /skills, /agent <name>, /export, /quit\n");

  while (true) {
    const promptLabel = selectedAgent ? `[${selectedAgent}] > ` : "tradingagents > ";
    const query = await rl.question(promptLabel);
    const trimmed = query.trim();

    if (!trimmed) continue;

    if (trimmed.startsWith("/")) {
      const [cmd, ...args] = trimmed.split(" ");
      const argStr = args.join(" ").trim();

      if (cmd === "/quit" || cmd === "/exit") {
        console.log("Exiting TradingAgents. Good day!");
        break;
      }

      if (cmd === "/help") {
        console.log("\nAvailable Commands:");
        console.log("  /agents           List the 4 specialist financial agents");
        console.log("  /skills           List the 16 financial research skills");
        console.log("  /agent <name>     Select a specialist (equity, macro, quant, risk, or 'all')");
        console.log("  /export           Save the last research report to a Markdown file");
        console.log("  /clear            Clear the terminal screen");
        console.log("  /help             Show this guidance menu");
        console.log("  /quit             Exit the session\n");
        continue;
      }

      if (cmd === "/agents") {
        console.log("\nSpecialist Financial Agents:");
        BUILTIN_AGENTS.forEach(a => {
          console.log(`  - ${a.name} (${a.label}): ${a.description.slice(0, 80)}...`);
        });
        console.log();
        continue;
      }

      if (cmd === "/skills") {
        console.log("\nFinancial Research Skills & Playbooks:");
        BUILTIN_SKILLS.forEach(s => {
          console.log(`  - ${s.name.padEnd(24)} [${s.group}]: ${s.description.slice(0, 70)}...`);
        });
        console.log();
        continue;
      }

      if (cmd === "/agent") {
        if (!argStr || argStr === "all") {
          selectedAgent = null;
          console.log("Selected: Multi-Agent Research Committee (All Specialists)");
        } else {
          const match = BUILTIN_AGENTS.find(a => a.name.toLowerCase() === argStr.toLowerCase());
          if (match) {
            selectedAgent = match.name;
            console.log(`Selected: ${match.label} Agent`);
          } else {
            console.log(`Agent '${argStr}' not found. Type /agents for options.`);
          }
        }
        continue;
      }

      if (cmd === "/export") {
        if (!lastReport) {
          console.log("No report generated yet to export.");
        } else {
          const savedPath = exportReport(lastReport);
          console.log(`Report exported successfully to: ${savedPath}`);
        }
        continue;
      }

      if (cmd === "/clear") {
        console.clear();
        continue;
      }

      console.log(`Unknown command: ${cmd}. Type /help for assistance.`);
      continue;
    }

    // Process financial question
    console.log(`\nResearching: "${trimmed}"...`);
    console.log("Streaming multi-agent workflow events:\n");

    try {
      for await (const envelope of engine.askStream(trimmed, { agent: selectedAgent })) {
        const ev = envelope.event;
        if (ev.type === "agent.started") {
          console.log(`  [+] Agent Started: ${ev.name}`);
        } else if (ev.type === "agent.step") {
          console.log(`      Step ${ev.step} (${ev.agent})`);
        } else if (ev.type === "tool.called") {
          console.log(`      -> Tool Call: ${ev.name}(${JSON.stringify(ev.args)})`);
        } else if (ev.type === "tool.completed") {
          console.log(`      <- Tool Result [${ev.evidenceId || "ok"}]: ${ev.summary}`);
        } else if (ev.type === "notice") {
          console.log(`  [*] ${ev.text}`);
        } else if (ev.type === "turn.completed") {
          console.log("\n==================== RESEARCH REPORT ====================");
          console.log(ev.answer);
          console.log("=========================================================\n");
          lastReport = ev.answer;
        }
      }
    } catch (err) {
      console.error(`Error processing inquiry: ${err.message}`);
    }
  }

  rl.close();
}
