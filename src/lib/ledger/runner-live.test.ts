/**
 * LIVE integration test: Runner + ledger wiring with real execution.
 *
 * Guarded by LEDGER_LIVE_E2E=1 — skipped in the normal `pnpm test` run.
 *
 * What it does (all harmless):
 *  1. Runs a real local subprocess (node -e "console.log(...)") and records
 *     run_started -> tool_use -> tool_result -> run_finished in the ledger.
 *  2. Runs a real DeepSeek call via `dsh headless` ("1+1等于几?") and records
 *     run_started -> assistant_text (real model output) -> run_finished.
 *  3. Verifies the hash chain and that every step is queryable by taskId.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import type { RunnerEvent } from "../adapters/types";
import { verifyLedger } from "./verify";
import { queryLedger } from "./writer";
import { recordRunnerEvent, type RunnerLedgerContext } from "./runner-events";

const LIVE = process.env.LEDGER_LIVE_E2E === "1";

const AUTH = "runner-integration-test";

describe.skipIf(!LIVE)("runner + ledger live wiring", () => {
  it("records a real subprocess run step by step", () => {
    const dir = mkdtempSync(join(tmpdir(), "runner-live-"));
    const ledgerPath = join(dir, "ledger.jsonl");
    const taskId = `live-cmd-${Date.now()}`;
    const ctx: RunnerLedgerContext = { taskId, actor: "local-runner", authSource: AUTH };

    const startedAt = Date.now();
    recordRunnerEvent(
      ledgerPath,
      { type: "run_started", adapterId: "local-runner", mode: "supervised", cwd: dir },
      ctx,
    );

    const argv = ["-e", "console.log('hello from ledger runner');"];
    recordRunnerEvent(
      ledgerPath,
      { type: "tool_use", name: "exec", inputSummary: `node ${argv.join(" ")}` },
      ctx,
    );

    const proc = spawnSync("node", argv, { encoding: "utf8", timeout: 30000 });
    const ok = proc.status === 0;
    const outLine = (proc.stdout ?? "").trim().split("\n")[0] ?? "";
    recordRunnerEvent(
      ledgerPath,
      { type: "log_line", stream: "stdout", text: outLine },
      ctx,
    );
    recordRunnerEvent(
      ledgerPath,
      { type: "tool_result", name: "exec", ok, exitCode: proc.status ?? -1 },
      ctx,
    );
    recordRunnerEvent(
      ledgerPath,
      { type: "run_finished", exitCode: proc.status ?? 1, durationMs: Date.now() - startedAt },
      ctx,
    );

    expect(ok).toBe(true);
    expect(outLine).toBe("hello from ledger runner");

    const check = verifyLedger(ledgerPath);
    expect(check.ok).toBe(true);
    expect(check.recordCount).toBe(5);

    const steps = queryLedger(ledgerPath, { taskId });
    expect(steps.map((r) => (r.detail as { event: string }).event)).toEqual([
      "run_started",
      "tool_use",
      "log_line",
      "tool_result",
      "run_finished",
    ]);
  });

  it("records a real DeepSeek answer step by step", () => {
    const dir = mkdtempSync(join(tmpdir(), "runner-live-"));
    const ledgerPath = join(dir, "ledger.jsonl");
    const taskId = `live-deepseek-${Date.now()}`;
    const ctx: RunnerLedgerContext = { taskId, actor: "deepseek", authSource: AUTH };

    const startedAt = Date.now();
    recordRunnerEvent(
      ledgerPath,
      { type: "run_started", adapterId: "deepseek", mode: "supervised", cwd: dir },
      ctx,
    );

    const prompt = "用一句话回答：1+1等于几？只给答案，不要解释。";
    const proc = spawnSync("dsh", ["headless", prompt], {
      encoding: "utf8",
      timeout: 120000,
      shell: true,
    });
    const answer = (proc.stdout ?? "").trim();
    // dsh may print extra lines; keep the whole output hashed, preview stored.
    recordRunnerEvent(
      ledgerPath,
      { type: "assistant_text", text: answer } as RunnerEvent,
      ctx,
    );
    recordRunnerEvent(
      ledgerPath,
      {
        type: "run_finished",
        exitCode: proc.status ?? 1,
        durationMs: Date.now() - startedAt,
        isError: proc.status !== 0,
      },
      ctx,
    );

    expect(proc.status).toBe(0);
    expect(answer.length).toBeGreaterThan(0);
    expect(answer).toContain("2");

    const check = verifyLedger(ledgerPath);
    expect(check.ok).toBe(true);
    expect(check.recordCount).toBe(3);

    const steps = queryLedger(ledgerPath, { taskId });
    expect(steps).toHaveLength(3);
    expect((steps[1].detail as { event: string }).event).toBe("assistant_text");
  }, 150000);
});
