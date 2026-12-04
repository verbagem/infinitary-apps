import type { AccountView } from "@shared/accounts";
import type { ComputerSignIns } from "@shared/signIns";
import { describe, expect, it } from "vitest";
import { computerSelectors, computersSaying } from "../../../tests/helpers/accountSelectors";
import type { TaskRecord } from "../storage/taskRecords";
import { startClaudeAccountCards } from "./claudeAccountCardsHost";

/**
 * The Claude account cards for a computer that runs work, from the
 * captain's answers on the plan for more than one Claude subscription:
 * claude-folder "always" (an account connected before the update signs in
 * once into a folder of its own, there too) and claude-midtask "stay" (a
 * spent account's work waits, and a card offers to move it now).
 */

const NOW = Date.parse("2026-12-03T12:00:00Z");
const MINI = "6f1c2a1e-5b7d-4c55-9a43-1f0e2d3c4b5a";

type Card = { id: string; title: string; body?: string; actions?: { effect?: unknown }[] };

function claude(id: string, extra: Partial<AccountView> = {}): AccountView {
  return {
    id,
    providerId: "anthropic-claude",
    kind: "subscription_oauth",
    label: `${id}@example.com`,
    enabled: true,
    connected: true,
    pinned: false,
    createdAt: 1,
    claudeLogin: "own-folder",
    ...extra,
  };
}

/** The Mac mini's accounts as it last said them, and its started tasks each waiting on one. */
function world(accounts: AccountView[]) {
  const state = {
    signIns: { providers: [], accounts, quota: null } as ComputerSignIns | null,
    listed: true,
    waiting: new Map<string, string[]>(),
    /** Work not yet started there, held on its plan side's allowance, by the account it last ran on. */
    apart: new Map<string, string[]>(),
    up: new Map<string, Card>(),
    withdrawn: [] as string[],
  };
  const said = (deviceId: string) => (deviceId === MINI ? state.signIns : null);
  const started = () =>
    [...state.waiting].flatMap(([accountId, titles]) =>
      titles.map(
        (title) =>
          ({
            id: title,
            title,
            deviceId: MINI,
            bound: `${accountId}@${MINI}`,
          }) as unknown as TaskRecord,
      ),
    );
  const unstarted = () =>
    [...state.apart].flatMap(([accountId, titles]) =>
      titles.map(
        (title) =>
          ({
            id: title,
            title,
            deviceId: MINI,
            gate: { kind: "quota-reset" },
            from: `${accountId}@${MINI}`,
          }) as unknown as TaskRecord,
      ),
    );
  let tick = () => {};
  const host = startClaudeAccountCards({
    computerIds: () => (state.listed ? [MINI] : []),
    computers: () => computersSaying(said, { now: () => NOW, names: { [MINI]: "Mac mini" } }),
    // Where the switch card offers the move, by the rule every computer chooses by.
    selectors: () => {
      const every = computerSelectors(said, { now: () => NOW });
      return {
        at: (deviceId: string | null) => every.at(deviceId),
        // Whether its project's plan side has room is the selector's rule
        // (`AccountSelector.waitsApartOn`); here each such task names its account.
        waitsApartOn: (taskId: string, deviceId: string | null, from: string) =>
          deviceId === MINI &&
          unstarted().some(
            (record) =>
              record.id === taskId && (record as unknown as { from: string }).from === from,
          ),
      };
    },
    tasks: { listActive: started, listOpen: unstarted },
    boundAccount: (record) => (record as unknown as { bound: string }).bound,
    // Work served no Claude model waits: nothing moves it by itself.
    servedModel: () => undefined,
    switchAccount: async () => {
      throw new Error("nothing moves by itself here");
    },
    couldNotMove: (_taskId, _from, error) => {
      throw error;
    },
    cards: {
      raiseHostCard: (card) => {
        state.up.set(card.id, card as Card);
      },
      withdrawHostCard: (id) => {
        state.up.delete(id);
        state.withdrawn.push(id);
      },
    },
    ticker: {
      register: (_name, _cadence, run) => {
        tick = () => run(NOW);
        return () => {};
      },
    },
  });
  return { state, cards: { sync: () => tick(), signInEnded: host.signInEnded } };
}

describe("the card asking an older Claude account on a computer to sign in once more", () => {
  it("asks once for an account there on that computer's Terminal login, and its Sign in names it there", () => {
    const { state, cards } = world([claude("alex", { claudeLogin: "terminal" }), claude("sam")]);
    cards.sync();
    const id = `card-claude-own-folder-alex@${MINI}`;
    expect([...state.up.keys()]).toEqual([id]);
    expect(state.up.get(id)?.title).toBe("Sign in to alex@example.com on Mac mini once more");
    expect(state.up.get(id)?.actions?.[0]?.effect).toEqual({
      kind: "host",
      op: "restore-account",
      arg: `alex@${MINI}`,
    });
    state.up.clear();
    cards.sync();
    expect(state.up.size).toBe(0);
  });

  it("withdraws once the account there has its own folder, or the computer lets it go", () => {
    const { state, cards } = world([claude("alex", { claudeLogin: "terminal" })]);
    cards.sync();
    state.signIns = { providers: [], accounts: [claude("alex")], quota: null };
    cards.sync();
    expect(state.withdrawn).toEqual([`card-claude-own-folder-alex@${MINI}`]);

    const gone = world([claude("alex", { claudeLogin: "terminal" })]);
    gone.cards.sync();
    gone.state.signIns = null;
    gone.cards.sync();
    expect(gone.state.withdrawn).toEqual([]);
    gone.state.listed = false;
    gone.cards.sync();
    expect(gone.state.withdrawn).toEqual([`card-claude-own-folder-alex@${MINI}`]);
  });

  // The approved plan: the card names the row's email and organization, so the
  // captain signs in as the same person, on a computer that runs work too.
  it("names the organization the account there last signed in under", () => {
    const { state, cards } = world([
      claude("alex", { claudeLogin: "terminal", organization: "Builder's Studio" }),
    ]);
    cards.sync();
    expect(state.up.get(`card-claude-own-folder-alex@${MINI}`)?.body).toContain(
      "Sign in as alex@example.com in Builder&#39;s Studio",
    );
  });

  // The card is the only way to that sign-in, so a sign-in there that leaves
  // the account on the computer's Terminal login asks again.
  it("asks again after a sign-in there that left it on the Terminal's login, keeps it while the computer is silent, and goes once it moved", () => {
    const { state, cards } = world([claude("alex", { claudeLogin: "terminal" })]);
    const id = `card-claude-own-folder-alex@${MINI}`;
    cards.sync();
    state.up.clear();
    cards.sync();
    expect(state.up.size).toBe(0);
    cards.signInEnded(`alex@${MINI}`);
    expect([...state.up.keys()]).toEqual([id]);
    // A computer that has said nothing since keeps its card.
    state.signIns = null;
    cards.signInEnded(`alex@${MINI}`);
    expect([...state.up.keys()]).toEqual([id]);
    expect(state.withdrawn).toEqual([]);
    state.signIns = { providers: [], accounts: [claude("alex")], quota: null };
    cards.signInEnded(`alex@${MINI}`);
    expect(state.withdrawn).toEqual([id]);
  });

  it("never asks an account set up with access for Claude Code, or one turned off", () => {
    const { state, cards } = world([
      claude("org", { claudeLogin: "terminal", access: "organization" }),
      claude("off", { claudeLogin: "terminal", enabled: false }),
    ]);
    cards.sync();
    expect(state.up.size).toBe(0);
  });
});

describe("the card offering to move work waiting on a spent Claude account there", () => {
  const spent = { class: "no_headroom" as const, since: NOW - 60_000, resetsAt: NOW + 3_600_000 };

  it("offers the work there a move to another account of that computer, and goes when nothing waits", () => {
    const { state, cards } = world([
      claude("max", { planSide: "personal", cutOff: spent }),
      claude("pro", { planSide: "personal" }),
    ]);
    state.waiting.set("max", ["Fix the login page"]);
    cards.sync();
    const id = `card-claude-switch-max@${MINI}`;
    const card = state.up.get(id);
    expect(card?.title).toBe("Move waiting Claude work to pro@example.com?");
    expect(card?.body).toContain("Fix the login page");
    expect(card?.body).toContain("This work runs on Mac mini");
    expect(card?.body).not.toContain("different kind of plan");
    expect(card?.actions?.[0]?.effect).toEqual({
      kind: "host",
      op: "switch-claude-account",
      arg: `max@${MINI}:pro@${MINI}`,
    });
    state.waiting.clear();
    cards.sync();
    expect(state.withdrawn).toEqual([id]);
  });

  it("offers work there not yet started, held because its plan side has no room, a move across", () => {
    const { state, cards } = world([
      claude("max", { planSide: "personal", cutOff: spent }),
      claude("seat", { planSide: "work" }),
    ]);
    state.apart.set("max", ["Write the release notes"]);
    cards.sync();
    const card = state.up.get(`card-claude-switch-max@${MINI}`);
    expect(card?.body).toContain("Write the release notes");
    expect(card?.body).toContain("different kind of plan");
    expect(card?.actions?.[0]?.effect).toEqual({
      kind: "host",
      op: "switch-claude-account",
      arg: `max@${MINI}:seat@${MINI}`,
    });
  });

  it("says so when the only account there with room is on the other side", () => {
    const { state, cards } = world([
      claude("max", { planSide: "personal", cutOff: spent }),
      claude("seat", { planSide: "work" }),
    ]);
    state.waiting.set("max", ["Fix the login page"]);
    cards.sync();
    expect(state.up.get(`card-claude-switch-max@${MINI}`)?.body).toContain(
      "different kind of plan",
    );
  });

  it("offers nothing while the account still has allowance, or nothing there has room", () => {
    const { state, cards } = world([claude("max"), claude("pro", { cutOff: spent })]);
    state.waiting.set("max", ["Fix the login page"]);
    cards.sync();
    expect(state.up.size).toBe(0);
    state.signIns = {
      providers: [],
      accounts: [claude("max", { enabled: false }), claude("pro", { cutOff: spent })],
      quota: null,
    };
    state.waiting.set("pro", ["Write the docs"]);
    cards.sync();
    expect(state.up.size).toBe(0);
  });
});
