// Crew work on a Claude account that ran out (INF-8296's approved plan, the
// captain's answer "First mate and crew" and the words "it should be based
// on an account actually running out", "personal vs work are separate
// still"): it moves by itself to the same-side account with the most room.
import type { Said } from "@shared/i18n/said";
import { CLAUDE_PROVIDER_ID } from "@shared/providers";
import type { QuotaSnapshotView } from "@shared/quota";
import { describe, expect, it } from "vitest";
import { computerSelectors } from "../../../tests/helpers/accountSelectors";
import { AccountSelector } from "../routing/accountRouter";
import { openInMemoryDatabase } from "../storage/db";
import { DecisionStore } from "../storage/decisionStore";
import type { TaskRecord } from "../storage/taskRecords";
import { startClaudeAccountCards } from "./claudeAccountCardsHost";

type Side = "work" | "personal";
type Account = {
  id: string;
  label: string;
  side?: Side;
  /** Percent left, as the allowance reading says; undefined reads nothing. */
  percent?: number;
  /** A spent allowance cut the account off (`AccountVault.cutOff` `no_headroom`). */
  spent?: boolean;
};
type Task = { id: string; title: string; accountId: string; busy: boolean };
type Move = { taskId: string; from: string; to: string; fromSpent: boolean };

const OPUS = { provider: CLAUDE_PROVIDER_ID, id: "claude-opus-5-5" };
// A move never routes or records a decision, so one store serves every world.
const decisions = new DecisionStore(openInMemoryDatabase());

function world(accounts: Account[], tasks: Task[]) {
  const moves: Move[] = [];
  const cards = new Map<string, { id: string; body?: string }>();
  const byId = (id: string) => accounts.find((account) => account.id === id);
  // This Mac's own accounts as the computer port reads them (`ComputerSignInsSide.now`).
  const computers = {
    at: () => ({
      id: null,
      place: null,
      signIns: {
        now: () => ({
          accounts: accounts.map((account) => ({
            id: account.id,
            providerId: CLAUDE_PROVIDER_ID,
            label: account.label,
            enabled: true,
            onTerminalLogin: false,
            onAccess: false,
            spent: account.spent ?? false,
            ...(account.side ? { planSide: account.side } : {}),
          })),
          allowance: null,
        }),
      },
    }),
  };
  const quota = {
    latest: (): QuotaSnapshotView => ({
      generatedAt: "2026-12-03T12:00:00Z",
      fetchedAt: 0,
      providers: accounts.map((account) => ({
        provider: "claude",
        label: "Claude",
        accountId: account.id,
        status: "ok" as const,
        stale: false,
        windows:
          account.percent === undefined
            ? []
            : [{ id: "weekly", label: "weekly", percentRemaining: account.percent }],
      })),
    }),
  };
  const selector = new AccountSelector({
    pool: {
      list: () =>
        accounts.map((account) => ({
          id: account.id,
          providerId: CLAUDE_PROVIDER_ID,
          label: account.label,
          enabled: true,
        })) as never,
      pinnedAccount: () => undefined,
      connectedSync: () => true,
      withheldReason: () => undefined,
      markSelected: () => {},
      planSideSync: (id) => byId(id)?.side,
      // A run-out's cut-off, as the vault holds it (`AccountVault.heldSpent`).
      heldSpent: (id) => byId(id)?.spent ?? false,
    },
    quota,
    flagshipAccountId: () => null,
    decisions,
  });
  const records = () =>
    tasks.map(
      (task) =>
        ({
          id: task.id,
          title: task.title,
          accountId: task.accountId,
          deviceId: null,
          status: "active",
        }) as unknown as TaskRecord,
    );
  const host = startClaudeAccountCards({
    computerIds: () => [],
    computers: () => computers,
    selectors: () => computerSelectors(() => null, { home: selector }),
    tasks: { listActive: records, listOpen: () => [] },
    boundAccount: (record) => record.accountId ?? undefined,
    servedModel: () => OPUS,
    // The move as `TaskMoves.switchAccount` makes it: a task mid-turn is refused.
    switchAccount: async (taskId, to): Promise<{ ok: boolean; said: Said }> => {
      const task = tasks.find((entry) => entry.id === taskId);
      if (!task || task.busy) return { ok: false, said: { m: "crewmateSwitchBusy" } };
      moves.push({
        taskId,
        from: task.accountId,
        to,
        fromSpent: byId(task.accountId)?.spent ?? false,
      });
      task.accountId = to;
      return { ok: true, said: { m: "crewmateSwitchDone" } };
    },
    couldNotMove: (_taskId, _from, error) => {
      throw error;
    },
    cards: {
      raiseHostCard: (card) => {
        cards.set(card.id, card);
      },
      withdrawHostCard: (id) => {
        cards.delete(id);
      },
    },
    ticker: { register: () => () => {} },
  });
  return { host, moves, cards };
}

/** Lets each started move, an async call, finish. */
async function settle(): Promise<void> {
  for (let turn = 0; turn < 5; turn += 1) await Promise.resolve();
}

describe("crew work on a Claude account that ran out", () => {
  it("moves each task to the same-side account with the most room, with no card", async () => {
    const accounts: Account[] = [
      { id: "a", label: "Personal A", side: "personal", percent: 0, spent: true },
      { id: "b", label: "Personal B", side: "personal", percent: 15 },
      { id: "c", label: "Personal C", side: "personal", percent: 60 },
      { id: "w", label: "Work seat", side: "work", percent: 95 },
    ];
    const tasks: Task[] = [
      { id: "t1", title: "Fix the login timeout", accountId: "a", busy: false },
      { id: "t2", title: "Write the release notes", accountId: "a", busy: false },
    ];
    const { host, moves, cards } = world(accounts, tasks);
    host.sync();
    await settle();
    expect(moves.map((move) => [move.taskId, move.to])).toEqual([
      ["t1", "c"],
      ["t2", "c"],
    ]);
    expect(cards.size).toBe(0);
  });

  it("moves nothing off an account that still serves, however the others rank", async () => {
    const accounts: Account[] = [
      { id: "a", label: "Personal A", side: "personal", percent: 3 },
      { id: "b", label: "Personal B", side: "personal", percent: 99 },
    ];
    const tasks: Task[] = [
      { id: "t1", title: "Fix the login timeout", accountId: "a", busy: false },
    ];
    const { host, moves, cards } = world(accounts, tasks);
    host.sync();
    await settle();
    expect(moves).toEqual([]);
    expect(cards.size).toBe(0);
  });

  it("leaves a crossing to the other side to the captain's card", async () => {
    const accounts: Account[] = [
      { id: "a", label: "Personal A", side: "personal", percent: 0, spent: true },
      { id: "b", label: "Personal B", side: "personal", percent: 0, spent: true },
      { id: "w", label: "Work seat", side: "work", percent: 95 },
    ];
    const tasks: Task[] = [
      { id: "t1", title: "Fix the login timeout", accountId: "a", busy: false },
    ];
    const { host, moves, cards } = world(accounts, tasks);
    host.sync();
    await settle();
    expect(moves).toEqual([]);
    expect(cards.get("card-claude-switch-a")?.body).toContain("Fix the login timeout");
  });

  it("moves a task mid-turn once its turn ends, as its record changes", async () => {
    const accounts: Account[] = [
      { id: "a", label: "Personal A", side: "personal", percent: 0, spent: true },
      { id: "b", label: "Personal B", side: "personal", percent: 40 },
    ];
    const tasks: Task[] = [
      { id: "t1", title: "Fix the login timeout", accountId: "a", busy: true },
    ];
    const { host, moves, cards } = world(accounts, tasks);
    host.sync();
    await settle();
    expect(moves).toEqual([]);
    expect(cards.size).toBe(0);
    // The turn's end writes the task's record, which looks again at once.
    (tasks[0] as Task).busy = false;
    host.tasksChanged();
    host.tasksChanged();
    await settle();
    expect(moves.map((move) => move.to)).toEqual(["b"]);
  });
});

/** A small deterministic generator (mulberry32): the same seed gives the same runs. */
function generator(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    chance: (p: number) => next() < p,
    pick: <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)] as T,
  };
}

// The plan's rule R5, over generated runs of the real selector and move
// trigger: readings, run-outs, resets and busy turns on two to four accounts
// of both sides, with up to four tasks.
describe("crew moves by themselves, over generated runs", () => {
  const SEED = 8296;
  const RUNS = 300;
  const STEPS = 10;

  it(`moves a task only off a spent account, only to the same side, and never onto a spent one (seed ${SEED}, ${RUNS} runs)`, async () => {
    const random = generator(SEED);
    const SIDES = ["work", "personal", undefined] as const;
    const READINGS = [undefined, 0, 5, 30, 60, 95] as const;
    let total = 0;
    for (let run = 0; run < RUNS; run += 1) {
      const accounts: Account[] = Array.from(
        { length: 2 + Math.floor(random.pick([0, 1, 2])) },
        (_, index) => {
          const side = random.pick(SIDES);
          return {
            id: `acct_${index}`,
            label: `Account ${index}`,
            ...(side ? { side } : {}),
            percent: random.pick(READINGS),
          };
        },
      );
      const tasks: Task[] = Array.from(
        { length: 1 + Math.floor(random.pick([0, 1, 2, 3])) },
        (_, index) => ({
          id: `task_${index}`,
          title: `Task ${index}`,
          accountId: random.pick(accounts).id,
          busy: false,
        }),
      );
      const { host, moves } = world(accounts, tasks);
      let judged = 0;
      for (let step = 0; step < STEPS; step += 1) {
        for (const account of accounts) {
          if (random.chance(0.3)) account.percent = random.pick(READINGS);
          // A run-out cuts the account off; a reset ends the cut-off.
          const runsOut = random.chance(0.2);
          if (runsOut) account.spent = true;
          else if (account.spent && random.chance(0.2)) account.spent = false;
        }
        for (const task of tasks) task.busy = random.chance(0.3);
        const before = new Map(accounts.map((account) => [account.id, { ...account }]));
        host.sync();
        await settle();
        for (const move of moves.slice(judged)) {
          const from = before.get(move.from) as Account;
          const to = before.get(move.to) as Account;
          const context = `run ${run} step ${step}: ${move.taskId} ${move.from} -> ${move.to}`;
          // R5: only after its account is cut off as spent ...
          expect(from.spent, context).toBe(true);
          // ... only to the same side, work or personal ...
          if (from.side && to.side) expect(to.side, context).toBe(from.side);
          // ... and onto an account that serves, so it does not move again at once.
          expect(to.spent ?? false, context).toBe(false);
          expect(to.percent ?? 1, context).toBeGreaterThan(0);
        }
        total += moves.length - judged;
        judged = moves.length;
      }
    }
    // The runs reach the move they judge.
    expect(total).toBeGreaterThan(RUNS / 2);
  });
});
