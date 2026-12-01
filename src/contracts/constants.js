// Copyright 2026 Tauric Research / TradingAgents JavaScript Replicate
// SPDX-License-Identifier: Apache-2.0

export const APP_NAME = "tradingagents";
export const APP_TITLE = "TradingAgents";
export const VERSION = "1.0.0";
export const EVENT_SCHEMA_VERSION = 1;

/** Core execution caps and timeouts */
export const LIMITS = {
  maxSteps: 15,
  maxTurnSteps: 40,
  maxOutputTokens: 4096,
  contextWindow: 128000,
  requestTimeoutMs: 60000,
  stallTimeoutMs: 45000,
  finalGraceMs: 30000
};

/** System notice codes */
export const NOTICE = {
  stepCapReached: "cap_steps",
  tokenCapReached: "cap_tokens",
  timeCapReached: "cap_time",
  answerEmpty: "answer_empty",
  capabilityUnavailable: "capability_unavailable",
  offlineFallback: "offline_fallback"
};

/** Default confidence and return thresholds */
export const STAT_THRESHOLDS = {
  minReturnsForVol: 20,
  minReturnsForVaR: 100,
  minReturnsForES: 250,
  minReturnsForBeta: 60,
  annualizedDaysMin: 90
};
