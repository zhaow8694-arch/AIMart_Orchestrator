/**
 * Accountability ledger — Runner event bridge.
 *
 * Wires RunnerEvents (emitted by agent runtime adapters while a task runs)
 * into the append-only ledger: every step of a Runner run becomes one
 * LedgerRecord, so "what the Runner did" is fully auditable afterwards.
 */
import type { RunnerEvent } from "../adapters/types";

import { sha256Hex, type LedgerRecord, type LedgerRecordInput } from "./types";
import { appendLedgerRecord } from "./writer";

/** Who/what is performing the run, and under which task. */
export interface RunnerLedgerContext {
  /** Task/run this change belongs to (LedgerRecord.taskId). */
  taskId: string;
  /** Identity of the acting AI (e.g. "deepseek", "codex", "claude-code"). */
  actor: string;
  /** Where the authorization for this run came from. */
  authSource: string;
}

const TEXT_PREVIEW_LIMIT = 200;

function preview(text: string, limit: number = TEXT_PREVIEW_LIMIT): string {
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

/**
 * Map one RunnerEvent to a LedgerRecordInput. Pure function — no I/O —
 * so the mapping itself is unit-testable without touching a ledger file.
 */
export function runnerEventToLedgerInput(
  event: RunnerEvent,
  ctx: RunnerLedgerContext,
  timestamp: string = new Date().toISOString(),
): LedgerRecordInput {
  const base = {
    timestamp,
    actor: ctx.actor,
    taskId: ctx.taskId,
    authSource: ctx.authSource,
    beforeHash: "unknown",
    afterHash: "unknown",
  };

  switch (event.type) {
    case "run_started":
      return {
        ...base,
        actor: event.adapterId || ctx.actor,
        changeType: "command",
        detail: {
          event: "run_started",
          mode: event.mode,
          cwd: event.cwd,
          sessionId: event.sessionId ?? null,
        },
      };
    case "assistant_text":
      return {
        ...base,
        changeType: "api",
        detail: {
          event: "assistant_text",
          textPreview: preview(event.text),
          textLength: event.text.length,
          textHash: sha256Hex(event.text),
        },
      };
    case "tool_use":
      return {
        ...base,
        changeType: "command",
        detail: {
          event: "tool_use",
          name: event.name,
          inputSummary: preview(event.inputSummary),
        },
      };
    case "tool_result":
      return {
        ...base,
        changeType: "command",
        detail: {
          event: "tool_result",
          name: event.name,
          ok: event.ok,
          exitCode: event.exitCode ?? null,
        },
      };
    case "approval_required":
      return {
        ...base,
        changeType: "gate",
        detail: {
          event: "approval_required",
          command: preview(event.command),
          risk: event.risk,
        },
      };
    case "log_line":
      return {
        ...base,
        changeType: "command",
        detail: {
          event: "log_line",
          stream: event.stream,
          textPreview: preview(event.text),
          textHash: sha256Hex(event.text),
        },
      };
    case "run_finished":
      return {
        ...base,
        changeType: "gate",
        detail: {
          event: "run_finished",
          exitCode: event.exitCode,
          durationMs: event.durationMs ?? null,
          numTurns: event.numTurns ?? null,
          costUsd: event.costUsd ?? null,
          isError: event.isError ?? false,
          sessionId: event.sessionId ?? null,
        },
      };
  }
}

/**
 * Record one RunnerEvent in the ledger file. Returns the stored record
 * (with seq/prevHash/hash assigned).
 */
export function recordRunnerEvent(
  ledgerPath: string,
  event: RunnerEvent,
  ctx: RunnerLedgerContext,
  timestamp?: string,
): LedgerRecord {
  return appendLedgerRecord(ledgerPath, runnerEventToLedgerInput(event, ctx, timestamp));
}

/**
 * Record a full ordered sequence of RunnerEvents for one run.
 */
export function recordRunnerRun(
  ledgerPath: string,
  events: RunnerEvent[],
  ctx: RunnerLedgerContext,
): LedgerRecord[] {
  return events.map((event) => recordRunnerEvent(ledgerPath, event, ctx));
}
