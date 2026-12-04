import { needsReauthCardId, needsReauthCopy } from "@shared/credentialHealth";
import { signInPlace } from "@shared/signIns";
import { describe, expect, it } from "vitest";
import type { SignInsNow } from "../computers/computers";
import { needsReauthTargets, syncSignInAgainCards } from "./needsReauth";

describe("needsReauthTargets", () => {
  it("raises one target per auth_required account and ignores retryable misses", () => {
    const targets = needsReauthTargets({
      generatedAt: "2026-09-10T00:00:00.000Z",
      fetchedAt: 1,
      providers: [
        {
          provider: "claude",
          label: "Claude",
          accountId: "acct_cl1",
          accountLabel: "Personal",
          status: "auth_required",
          reason: "rejected_after_renewal",
          stale: false,
          windows: [],
        },
        {
          provider: "claude",
          label: "Claude",
          accountId: "acct_cl2",
          accountLabel: "Work",
          status: "unavailable",
          reason: "keychain_no_interactive_session",
          stale: false,
          windows: [],
        },
        {
          provider: "claude",
          label: "Claude",
          accountId: "acct_cl3",
          status: "unavailable",
          reason: "keychain_unreadable",
          stale: false,
          windows: [],
        },
        {
          provider: "codex",
          label: "Codex",
          accountId: "acct_ok",
          status: "ok",
          stale: false,
          windows: [{ id: "weekly", label: "weekly", percentRemaining: 50 }],
        },
      ],
    });
    expect(targets).toEqual([
      {
        accountId: "acct_cl1",
        providerName: "Claude",
        accountLabel: "Personal",
        cardId: needsReauthCardId("acct_cl1"),
        copy: needsReauthCopy("Claude", "Personal"),
      },
    ]);
  });

  it("a lapsed-refresh proof is the same terminal state", () => {
    const [target] = needsReauthTargets({
      generatedAt: "2026-09-10T00:00:00.000Z",
      fetchedAt: 1,
      providers: [
        {
          provider: "claude",
          label: "Claude",
          accountId: "acct_cl1",
          accountLabel: "Personal",
          status: "auth_required",
          reason: "refresh_token_lapsed",
          stale: false,
          windows: [],
        },
      ],
    });
    expect(target?.copy).toBe("Claude (Personal) needs you to sign in again.");
  });
});

// INF-8661's plan, part 4: a sign-in that lapsed on a computer that runs work
// asks to sign in again as the home's own does, by the same proof-gated rule.
describe("syncSignInAgainCards", () => {
  const MINI = "6f1c2a1e-5b7d-4c55-9a43-1f0e2d3c4b5a";
  const lapsed = (accountId: string) => ({
    generatedAt: "2026-09-10T00:00:00.000Z",
    fetchedAt: 1,
    providers: [
      {
        provider: "claude",
        label: "Claude",
        accountId,
        accountLabel: "Personal",
        status: "auth_required" as const,
        reason: "refresh_token_lapsed",
        stale: false,
        windows: [],
      },
    ],
  });
  const row = (id: string) => ({
    id,
    providerId: "anthropic-claude",
    label: `${id}@example.com`,
    enabled: true,
    onTerminalLogin: false,
    onAccess: false,
    spent: false,
  });

  function world() {
    const state = {
      home: { accounts: [row("acct_home")], allowance: lapsed("acct_home") } as SignInsNow | null,
      mini: { accounts: [row("alex")], allowance: lapsed("alex") } as SignInsNow | null,
      listed: [MINI],
      up: new Map<string, { body: string; restore?: string }>(),
    };
    const port = {
      at: (deviceId: string | null) => ({
        place: deviceId === null ? null : signInPlace({ name: "Mac mini", onThisMac: false }),
        signIns: { now: () => (deviceId === null ? state.home : state.mini) },
      }),
    };
    const cards = {
      hostCards: {
        addAuthDecisionCard: (
          id: string,
          _meta: string,
          body: string,
          options?: { restoreAccountId?: string },
        ) => {
          if (!state.up.has(id)) state.up.set(id, { body, restore: options?.restoreAccountId });
        },
        clearAuthDecisionCard: (id: string) => {
          state.up.delete(id);
        },
      },
      snapshot: () => [...state.up.keys()].map((id) => ({ id })),
    } as unknown as Parameters<typeof syncSignInAgainCards>[2];
    return { state, sync: () => syncSignInAgainCards(state.listed, port, cards) };
  }

  it("asks on each computer, naming where, and its Sign in starts that computer's sign-in", () => {
    const { state, sync } = world();
    sync();
    expect(state.up.get(needsReauthCardId("acct_home"))).toEqual({
      body: "Claude (acct_home@example.com) needs you to sign in again.",
      restore: "acct_home",
    });
    expect(state.up.get(needsReauthCardId(`alex@${MINI}`))).toEqual({
      body: "Claude (alex@example.com) on Mac mini needs you to sign in again.",
      restore: `alex@${MINI}`,
    });
  });

  it("keeps a silent computer's card, and drops it once it reads well or the computer is let go", () => {
    const { state, sync } = world();
    sync();
    const there = needsReauthCardId(`alex@${MINI}`);
    state.mini = null;
    sync();
    expect(state.up.has(there)).toBe(true);
    state.mini = { accounts: [row("alex")], allowance: null };
    sync();
    expect(state.up.has(there)).toBe(false);
    state.mini = { accounts: [row("alex")], allowance: lapsed("alex") };
    sync();
    expect(state.up.has(there)).toBe(true);
    state.listed = [];
    sync();
    expect(state.up.has(there)).toBe(false);
    expect(state.up.has(needsReauthCardId("acct_home"))).toBe(true);
  });
});
