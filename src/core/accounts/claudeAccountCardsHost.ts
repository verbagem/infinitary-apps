import type { Said } from "@shared/i18n/said";
import { CLAUDE_PROVIDER_ID } from "@shared/providers";
import { wordedPlace } from "@shared/signIns";
import type { AccountSelectors } from "../computers/accountChoice";
import type { Computer } from "../computers/computers";
import { TICK_PERIOD_MS, type Ticker } from "../orchestrator/ticker";
import { accountKeyOn, accountOnKey } from "../placed/placedAccounts";
import { waitingApart } from "../routing/projectSide";
import type { TaskRecord } from "../storage/taskRecords";
import { ClaudeAccountCards, type ClaudeAccountCardsOptions } from "./claudeAccountCards";
import { ClaudeRunoutMoves } from "./claudeRunoutMoves";

/** What the Claude account rules read of one computer through the port (`ComputerPort.at`). */
export type ClaudeComputer = Pick<Computer, "id" | "place"> & {
  signIns: Pick<Computer["signIns"], "now">;
};

/** The computer port as these rules read it: null is the home. */
export type ClaudeComputers = { at: (deviceId: string | null) => ClaudeComputer };

/** A computer's Claude accounts now, each by `accountKeyOn`; null while it has said nothing. */
function claudeAccountsAt(computers: ClaudeComputers, computer: string | null) {
  const now = computers.at(computer).signIns.now();
  if (!now) return null;
  return now.accounts
    .filter((account) => account.providerId === CLAUDE_PROVIDER_ID)
    .map((account) => ({ ...account, id: accountKeyOn(computer, account.id) }));
}

/**
 * The same-side Claude account a task moves to by itself, by `accountKeyOn`, or
 * undefined while it stays: only off an account a spent allowance cut off,
 * only for a task served a Claude model, and only to another Claude
 * account of the same computer that the one run-out rule picks there
 * (`AccountSelector.runOutTarget` on that computer's selector): the same
 * plan side, the most room, and serving its model. Room only on the other
 * side is left to the switch card, which asks first. The run-out moves and
 * the first mate's cut-off wake read this one rule, so the wake never tells
 * the first mate a task waits that is moving.
 */
export function claudeRunOutTarget(deps: {
  computers: () => ClaudeComputers;
  selectors: () => Pick<AccountSelectors, "at">;
  servedModel: (taskId: string) => { provider: string; id: string } | undefined;
}): (taskId: string, fromKey: string) => string | undefined {
  return (taskId, fromKey) => {
    const { deviceId: computer, accountId } = accountOnKey(fromKey);
    const account = claudeAccountsAt(deps.computers(), computer)?.find((row) => row.id === fromKey);
    if (!account?.spent) return undefined;
    const model = deps.servedModel(taskId);
    if (model?.provider !== CLAUDE_PROVIDER_ID) return undefined;
    const to = deps.selectors().at(computer).runOutTarget(CLAUDE_PROVIDER_ID, accountId, model.id);
    return to ? accountKeyOn(computer, to) : undefined;
  };
}

/** One computer's Claude account cards and run-out moves. */
type ClaudeAccountsAt = { cards: ClaudeAccountCards; moves: ClaudeRunoutMoves };

/**
 * The Claude accounts' own cards and moves on every computer
 * (docs/claude-client.md), one `ClaudeAccountCards` and one
 * `ClaudeRunoutMoves` for the home and for each computer that runs work,
 * each read through the computer port and synced each tick and when a
 * task changes: work on a spent Claude account moves by itself between
 * turns to a same-side account of the same computer, and only work that
 * cannot is offered on the switch card. A computer that has said nothing
 * of its sign-ins yet keeps what it had; one the home let go takes its
 * cards with it. A failed sync is logged, never thrown, so a card that
 * cannot be raised never stops the tick or the sign-in that asked for it.
 */
export function startClaudeAccountCards(deps: {
  /** Every computer that runs work the home keeps, by its device id; the home is always there. */
  computerIds: () => readonly string[];
  computers: () => ClaudeComputers;
  selectors: () => Pick<AccountSelectors, "at" | "waitsApartOn">;
  tasks: { listActive: () => TaskRecord[]; listOpen: () => TaskRecord[] };
  /** The account a started task is bound to, by `accountKeyOn` on its own computer. */
  boundAccount: (record: TaskRecord) => string | undefined;
  /** The model a started task is served on (`Router.servedChoice`). */
  servedModel: (taskId: string) => { provider: string; id: string } | undefined;
  /** `TaskMoves.switchAccount`, which takes an account by `accountKeyOn`. */
  switchAccount: (
    taskId: string,
    accountId: string,
    ranOut: { fromLabel: string },
  ) => Promise<{ ok: boolean; said: Said }>;
  /** A move that threw, said on the task with the account it could not leave. */
  couldNotMove: (taskId: string, fromLabel: string, error: unknown) => void;
  cards: ClaudeAccountCardsOptions["cards"];
  ticker: Pick<Ticker, "register">;
}): {
  sync: () => void;
  signInEnded: (accountKey: string) => void;
  tasksChanged: () => void;
} {
  const target = claudeRunOutTarget(deps);
  const kept = new Map<string | null, ClaudeAccountsAt>();
  const open = (computer: string | null): ClaudeAccountsAt => {
    const accounts = () => claudeAccountsAt(deps.computers(), computer) ?? [];
    const account = (key: string) => accounts().find((row) => row.id === key);
    const startedOn = (key: string) =>
      deps.tasks
        .listActive()
        .filter(
          (record) => (record.deviceId ?? null) === computer && deps.boundAccount(record) === key,
        );
    const moves = new ClaudeRunoutMoves({
      accounts,
      spent: (key) => account(key)?.spent === true,
      tasksOn: startedOn,
      target,
      move: deps.switchAccount,
      failed: deps.couldNotMove,
    });
    const cards = new ClaudeAccountCards({
      accounts,
      where: () => {
        const place = deps.computers().at(computer).place;
        return place ? wordedPlace(place).where : undefined;
      },
      organization: (key) => account(key)?.organization,
      onTerminalLogin: (key) => account(key)?.onTerminalLogin === true,
      onAccess: (key) => account(key)?.onAccess === true,
      spent: (key) => account(key)?.spent === true,
      waitingOn: (key) =>
        startedOn(key)
          .filter((record) => !moves.movesByItself(record.id, key))
          .map((record) => record.title),
      waitingApart: (key) =>
        waitingApart(
          deps.tasks.listOpen().filter((record) => (record.deviceId ?? null) === computer),
          (taskId, from) => deps.selectors().waitsApartOn(taskId, computer, from),
          key,
        ).map((record) => record.title),
      roomElsewhere: (key) => {
        const room = deps
          .selectors()
          .at(computer)
          .roomElsewhere(CLAUDE_PROVIDER_ID, accountOnKey(key).accountId);
        return room ? { ...room, accountId: accountKeyOn(computer, room.accountId) } : undefined;
      },
      planSide: (key) => account(key)?.planSide,
      cards: deps.cards,
    });
    return { cards, moves };
  };
  const at = (computer: string | null) => {
    let found = kept.get(computer);
    if (!found) {
      found = open(computer);
      kept.set(computer, found);
    }
    return found;
  };
  const listed = () => [null, ...deps.computerIds()];
  /** Each computer that has said its sign-ins, with its rules; a computer let go drops its cards. */
  const said = () => {
    const ids = listed();
    for (const [computer, gone] of kept)
      if (!ids.includes(computer)) {
        gone.cards.withdrawAll();
        kept.delete(computer);
      }
    return ids.filter((computer) => deps.computers().at(computer).signIns.now() !== null).map(at);
  };
  const guarded = (run: () => void) => {
    try {
      run();
    } catch (error) {
      console.warn("[claude-cards] could not sync:", error);
    }
  };
  const sync = () =>
    guarded(() => {
      for (const computer of said()) {
        computer.moves.sync();
        computer.cards.sync();
      }
    });
  deps.ticker.register("claude-account-cards", TICK_PERIOD_MS, sync);
  // A task's turn ending is the moment a task left on a spent account can
  // move, so a change to the task record looks again for moves only, once
  // per run of changes. It runs after the write that told it: a change
  // listener must not write tasks itself (`TaskService.onChange`).
  let looking = false;
  const tasksChanged = () => {
    if (looking) return;
    looking = true;
    queueMicrotask(() => {
      looking = false;
      guarded(() => {
        for (const computer of said()) computer.moves.sync();
      });
    });
  };
  return {
    sync,
    signInEnded: (key) =>
      guarded(() => {
        const computer = accountOnKey(key).deviceId;
        if (!listed().includes(computer)) return;
        // A computer that has said nothing keeps what it had, as on the tick.
        if (deps.computers().at(computer).signIns.now() === null) return;
        at(computer).cards.signInEnded(key);
      }),
    tasksChanged,
  };
}
