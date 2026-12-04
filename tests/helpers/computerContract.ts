import { join } from "node:path";
import { CLAUDE_PROVIDER_ID } from "@shared/providers";
import type { ComputerSignIns } from "@shared/signIns";
import { afterEach, describe, expect, it } from "vitest";
import { type AccountBackend, statusFromHealth } from "../../src/core/accounts/accountBackend";
import type { Computer } from "../../src/core/computers/computers";
import { createAccountStore } from "../../src/core/models/accountStore";
import type { AccountVault } from "../../src/core/pi/accountVault";
import { scratchDir } from "./scratchDirs";

/**
 * The computer port's one behavioral suite (src/core/computers/computers.ts;
 * INF-8661's approved plan, part 2): the same cases, with the same
 * assertions, run against each adapter, as `sessionContract.ts` runs one
 * suite against every session backend. A world gives the adapter over a
 * real account store holding two Claude accounts, each on a login that
 * reads healthy; the store is this suite's fixture, and nothing reaches a
 * provider.
 */

export type ComputerWorld = {
  computer: Computer;
  /** The store the computer's own sign-ins live in. */
  vault: AccountVault;
  /** Takes the computer out of reach; absent for one that never leaves it (the home). */
  drop?: () => void;
  close: () => Promise<void> | void;
};

/** The list each world's source names for every account it holds. */
export const LISTED = (): readonly string[] => ["claude-listed"];

/** The two accounts each world's store holds, as `ownStore` makes them. */
export type OwnAccounts = { claude: string; second: string };

/**
 * A Claude login that reads healthy, with no keychain and no network, on the
 * Terminal's login: its health says so as its binding does, as the real
 * backend reads both from one folder (`ClaudeAuth.subscriptionHealth`).
 */
function claudeStandIn(): AccountBackend {
  return {
    id: "claude",
    authTypes: () => ["oauth"],
    login: async () => {},
    logout: async () => undefined,
    health: async () => ({
      state: "healthy",
      authType: "oauth",
      stamp: { login: "contract-login", written: "file:1", client: "2.1.234" },
      claudeLogin: "terminal",
    }),
    renew: async () => ({ outcome: "renewed" }),
    status: async () =>
      statusFromHealth({ state: "healthy", authType: "oauth", claudeLogin: "terminal" }),
    binding: () => ({ via: "default-login" }),
  };
}

/** A computer's own store, signed in to Claude twice. */
export async function ownStore(
  prefix: string,
): Promise<{ vault: AccountVault; accounts: OwnAccounts }> {
  const dataDir = scratchDir(prefix);
  const { vault } = createAccountStore(
    { accountsDir: join(dataDir, "accounts") },
    {
      backends: [claudeStandIn()],
      packaged: false,
      claudeConfigDir: () => join(dataDir, "claude-config"),
      rail: "home",
    },
  );
  const bridge = {
    prompt: async () => "answer",
    notify: () => {},
    openExternal: async () => {},
  };
  const claude = await vault.add(CLAUDE_PROVIDER_ID, "oauth", bridge);
  const second = await vault.add(CLAUDE_PROVIDER_ID, "oauth", bridge);
  return { vault, accounts: { claude: claude.id, second: second.id } };
}

function rowOf(signIns: ComputerSignIns | undefined, accountId: string) {
  return signIns?.accounts.find((row) => row.id === accountId);
}

/** Runs the suite on one adapter; `open` makes a fresh world over a store `ownStore` made. */
export function computerContract(
  name: string,
  open: () => Promise<{ world: ComputerWorld; accounts: OwnAccounts }>,
): void {
  describe(`the computer port: ${name}`, () => {
    const closes: (() => Promise<void> | void)[] = [];
    afterEach(async () => {
      for (const close of closes.splice(0).reverse()) await close();
    });
    const world = async () => {
      const opened = await open();
      closes.push(opened.world.close);
      return opened;
    };

    it("says its store's rows, whole, after it was asked", async () => {
      const { world: w, accounts } = await world();
      const said = await w.computer.signIns.fresh();
      expect(said?.signIns.accounts.map((row) => row.id).sort()).toEqual(
        [accounts.claude, accounts.second].sort(),
      );
      expect(said?.signIns.accounts).toEqual(await w.vault.views());
      expect(said?.signIns.custom).toEqual([]);
      expect(typeof said?.asOf).toBe("number");
    });

    // INF-8661's plan, part 4: the account cards read every computer's
    // accounts by one rule, so each adapter states the same facts.
    it("names each account's standing now, after it said its rows", async () => {
      const { world: w, accounts } = await world();
      await w.computer.signIns.fresh();
      const now = w.computer.signIns.now();
      const views = await w.vault.views();
      expect([...(now?.accounts ?? [])].sort((a, b) => a.id.localeCompare(b.id))).toEqual(
        [accounts.claude, accounts.second].sort().map((id) => ({
          id,
          providerId: CLAUDE_PROVIDER_ID,
          label: views.find((row) => row.id === id)?.label,
          enabled: true,
          // The stand-in's login is the Terminal's (`binding` `default-login`).
          onTerminalLogin: true,
          onAccess: false,
          spent: false,
        })),
      );
    });

    it("shows each change made through set in the next said, and keeps it in its own store", async () => {
      const { world: w, accounts } = await world();
      await w.computer.signIns.fresh();
      const signIns = w.computer.signIns;

      await signIns.set({ kind: "rename", accountId: accounts.second, label: "Studio Claude" });
      expect(rowOf((await signIns.said())?.signIns, accounts.second)?.label).toBe("Studio Claude");

      await signIns.set({ kind: "set-enabled", accountId: accounts.second, enabled: false });
      expect(rowOf((await signIns.said())?.signIns, accounts.second)?.enabled).toBe(false);

      await signIns.set({
        kind: "pin",
        providerId: CLAUDE_PROVIDER_ID,
        accountId: accounts.claude,
      });
      expect(rowOf((await signIns.said())?.signIns, accounts.claude)?.pinned).toBe(true);
      expect(rowOf((await signIns.said())?.signIns, accounts.second)?.pinned).toBe(false);

      await signIns.set({ kind: "keep-going", accountId: accounts.claude, on: true });
      expect(rowOf((await signIns.said())?.signIns, accounts.claude)?.keepGoingOnCredits).toBe(
        true,
      );

      await signIns.set({ kind: "remove", accountId: accounts.second });
      expect(rowOf((await signIns.said())?.signIns, accounts.second)).toBeUndefined();

      // Saved where the account lives, not only in what was said.
      expect(w.vault.get(accounts.second)).toBeUndefined();
      expect(w.vault.get(accounts.claude)?.keepGoingOnCredits).toBe(true);
    });

    it("leaves a Claude account's own list out of what it says", async () => {
      // Each world's source names a list for every account (`LISTED`); the
      // report keeps one only for a Codex or Grok account, which the home's
      // rail narrows by (signInsReport.ts). This store holds only Claude.
      const { world: w } = await world();
      const served = (await w.computer.signIns.fresh())?.signIns.served ?? [];
      expect(served.length).toBeGreaterThan(0);
      expect(served.filter((row) => row.accountList)).toEqual([]);
    });

    it("refuses a change to an account it does not hold, and says nothing new", async () => {
      const { world: w } = await world();
      const before = await w.computer.signIns.fresh();
      await expect(
        w.computer.signIns.set({ kind: "rename", accountId: "acct-nobody", label: "Nobody" }),
      ).rejects.toThrow();
      expect((await w.computer.signIns.said())?.signIns.accounts).toEqual(before?.signIns.accounts);
    });

    it("refuses a change while out of reach in words that say so, and keeps what it said before", async (context) => {
      const { world: w, accounts } = await world();
      if (!w.drop) {
        context.skip();
        return;
      }
      const before = await w.computer.signIns.fresh();
      w.drop();
      expect(w.computer.reach()).toBe("out-of-reach");
      await expect(
        w.computer.signIns.set({ kind: "rename", accountId: accounts.second, label: "Away" }),
      ).rejects.toThrow("is out of reach, so nothing was sent.");
      expect(await w.computer.signIns.fresh()).toEqual(before);
      expect(w.vault.get(accounts.second)?.label).not.toBe("Away");
    });
  });
}
