// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

import { round } from "./series.js";

/**
 * Safe financial arithmetic expression evaluator.
 * Allows +, -, *, /, parenthesis, and numeric values. Prevents arbitrary code execution.
 */
export function evaluateExpression(expr) {
  if (!expr || typeof expr !== "string") return null;

  // Sanitize: allow only digits, decimal points, +, -, *, /, (, ), and spaces
  const sanitized = expr.replace(/[^0-9.\+\-*/() ]/g, "");
  if (!sanitized.trim()) return null;

  try {
    // Safe evaluation using Function with no globals
    const fn = new Function(`"use strict"; return (${sanitized});`);
    const val = fn();
    return typeof val === "number" && !Number.isNaN(val) && Number.isFinite(val) ? round(val, 4) : null;
  } catch {
    return null;
  }
}
