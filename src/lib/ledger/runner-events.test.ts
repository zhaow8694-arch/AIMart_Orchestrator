import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { RunnerEvent } from "../adapters/types";
import { verifyLedger } from "./verify";
import { queryLedger, readLedgerRecords } from "./writer";
import {
  recordRunnerEvent,
  recordRunnerRun,
  runnerEventToLedgerInput,
  type RunnerLedgerContext,
} from "./runner-events";

const CTX: RunnerLedgerContext = {
  taskId: "task-runner-001",
  actor: "deepseek",
  authSource: "runner-integration-test",
};

const TS = "2026-10-17T00:00:00.000Z";

function makeTempDir(): string {
  return mkdtempSync(join(tmpdir(), "runner-ledger-test-"));
}

describe("runner event bridge", () => {
  it("maps run_started to a command record", () => {
    const event: RunnerEvent = {
      type: "run_started",
      adapterId: "deepseek-cli",
      mode: "supervised",
      cwd: "C:\\work",
    };
    const input = runnerEventToLedgerInput(event, CTX, TS);
    expect(input.changeType).toBe("command");
    expect(input.actor).toBe("deepseek-cli");
    expect(input.taskId).toBe("task-runner-001");
    expect(input.detail).toMatchObject({ event: "run_started", mode: "supervised" });
  });

  it("maps assistant_text to an api record with hash, not full text", () => {
    const event: RunnerEvent = { type: "assistant_text", text: "1+1=2" };
    const input = runnerEventToLedgerInput(event, CTX, TS);
    expect(input.changeType).toBe("api");
    expect(input.detail).toMatchObject({ event: "assistant_text", textLength: 5 });
    expect(typeof (input.detail as Record<string, unknown>).textHash).toBe("string");
  });

  it("maps run_finished to a gate record", () => {
    const event: RunnerEvent = { type: "run_finished", exitCode: 0, durationMs: 1234 };
    const input = runnerEventToLedgerInput(event, CTX, TS);
    expect(input.changeType).toBe("gate");
    expect(input.detail).toMatchObject({ event: "run_finished", exitCode: 0 });
  });

  it("maps approval_required to a gate record", () => {
    const event: RunnerEvent = {
      type: "approval_required",
      command: "rm -rf /",
      risk: "high",
    };
    const input = runnerEventToLedgerInput(event, CTX, TS);
    expect(input.changeType).toBe("gate");
  });

  it("records a full run and the chain verifies", () => {
    const dir = makeTempDir();
    const ledgerPath = join(dir, "ledger.jsonl");
    const events: RunnerEvent[] = [
      { type: "run_started", adapterId: "deepseek-cli", mode: "supervised", cwd: "C:\\work" },
      { type: "assistant_text", text: "hello" },
      { type: "tool_use", name: "exec", inputSummary: "node -e ..." },
      { type: "tool_result", name: "exec", ok: true, exitCode: 0 },
      { type: "run_finished", exitCode: 0, durationMs: 500 },
    ];
    const records = recordRunnerRun(ledgerPath, events, CTX);

    expect(records).toHaveLength(5);
    expect(records.map((r) => r.seq)).toEqual([0, 1, 2, 3, 4]);
    expect(verifyLedger(ledgerPath).ok).toBe(true);
    expect(queryLedger(ledgerPath, { taskId: "task-runner-001" })).toHaveLength(5);
    expect(readLedgerRecords(ledgerPath)[4].detail).toMatchObject({
      event: "run_finished",
    });
  });

  it("recordRunnerEvent appends a single event", () => {
    const dir = makeTempDir();
    const ledgerPath = join(dir, "ledger.jsonl");
    const record = recordRunnerEvent(
      ledgerPath,
      { type: "log_line", stream: "stdout", text: "hi" },
      CTX,
      TS,
    );
    expect(record.seq).toBe(0);
    expect(record.taskId).toBe("task-runner-001");
  });
});
