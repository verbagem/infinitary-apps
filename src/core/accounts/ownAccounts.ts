import type { CutOff } from "@shared/authFailure";
import { REFRESH_TOKEN_LAPSED } from "@shared/credentialHealth";
import { KEYCHAIN_VALUE_FAILURE_THERE, type QuotaSnapshotView } from "@shared/quota";
import { AntigravityHome } from "../antigravity/antigravityHome";
import type { ClaudeAccess } from "../claude/claudeAccess";
import { claudeCredentialStamp, clearKeychainLock, readClaudeStore } from "../claude/claudeQuota";
import type { HostKeychain } from "../host";
import {
  type AccountStore,
  type AccountStoreOptions,
  createAccountStore,
} from "../models/accountStore";
import { PlanWatch } from "../models/planWatch";
import type { AppPaths } from "../paths";
import type { AccountVault } from "../pi/accountVault";
import { type ManagedAuth, quotaEntryForPiProvider } from "../quota/auth";
import { managedFromClaudeStore } from "../quota/claudeAuthResolve";
import { CreditsWatch } from "../quota/creditsSwitch";
import { createQuotaFetcher, type QuotaFetcherOptions } from "../quota/fetchQuota";
import type { ProviderOutcome } from "../quota/outcome";
import { claudeAccessOutcome } from "../quota/outcome";
import type { QuotaRefresh } from "../quota/quotaService";
import { lowestLeft, recordCutOff, roomOf, type SensedRoom } from "../quota/spentAllowance";
import { CredentialHealthService } from "./credentialHealthService";

/**
 * A computer's own sign-ins, built once for every computer (docs/helper.md,
 * "A new feature"): the account store with its model lists, the renewal
 * that runs before a sign-in expires, and the allowance read from each
 * account's own store, with what a reading, a cut-off and Keep going on
 * credits do to the account. The home (`createServices`) and a computer
 * that runs work (`startComputerAccounts`) each call it on their own data
 * folder; what stays theirs is said by an option.
 */
export type OwnAccountsOptions = {
  paths: Pick<AppPaths, "accountsDir">;
  store: AccountStoreOptions;
  /** Its terminal folder is the store's `claudeConfigDir`, so allowance and model lists read one folder. */
  claude: Omit<OwnClaude, "configDir">;
  now?: () => number;
  antigravity?: ConstructorParameters<typeof AntigravityHome>[0];
  clientVersion?: string;
};

/** This computer's Claude Code, which an account's allowance is read through. */
export type OwnClaude = {
  /** Access an organization or the person set up for Claude Code (`ClaudeAuthBackend.access`). */
  access: () => Promise<ClaudeAccess | undefined>;
  /** The terminal's folder, where an account connected before accounts had folders keeps its login. */
  configDir: () => string;
  keychain: HostKeychain;
  /**
   * Whether a read may let macOS ask about the saved passwords. At the home
   * the person may be at the screen; on a computer that runs work nobody
   * may be (the listed reason "nobody there"), so a read never asks, a lock
   * one left is cleared first, and what macOS would have asked about is
   * said at the home in words for a computer.
   */
  mayAsk: boolean;
};

export type OwnAccounts = AccountStore & {
  antigravity: AntigravityHome;
  health: CredentialHealthService;
  allowance: OwnAllowance;
};

/** What the sensor read adds where the computer has more to lay over it. */
export type SensorOptions = Pick<
  QuotaFetcherOptions,
  "http" | "endpoints" | "pushed" | "overlay"
> & {
  /** The catalog a reading is built over; a computer that runs work leaves it to the home. */
  models?: QuotaFetcherOptions["models"];
  /** A reading with more left than a refusal held: the refused readings laid over it end. */
  refusalEnded?: (accountId: string) => void;
};

export type OwnAllowance = {
  /** One sensor call per enabled sensed account, its credential from that account's own store. */
  sensor: (options: SensorOptions) => QuotaRefresh;
  /**
   * Each allowance read, the sensor's or a fixture's: a model-list read a
   * session's hold on its store deferred is tried again once it settles.
   * Never a snapshot push: a list read's own settle pushes one again, so a
   * retry started from a push would start itself.
   */
  reading: (refresh: QuotaRefresh) => QuotaRefresh;
  /** The lowest percent left in the sensor's own latest reading, before a refusal is laid over it. */
  sensedLeft: (accountId: string) => number | undefined;
  sensedRoom: (accountId: string) => SensedRoom | undefined;
  /** What was read under a login that changed is not the account's any more. */
  forget: (accountId: string) => void;
  /**
   * A typed cut-off a session met, recorded on its account (`recordCutOff`).
   * `refuse` lays a refused reading over this computer's own meter; a
   * computer that runs work has no meter of its own, so it omits it.
   */
  noteCutOff: (
    accountId: string,
    cutOff: CutOff,
    latest: QuotaSnapshotView | null | undefined,
    refusal?: OwnRefusal,
  ) => void;
  /**
   * An account's Keep going on credits switch, saved on this computer: a
   * spent allowance held after a refusal ends at once when `latest` says
   * its credits answer, since the switch was what was missing.
   */
  setKeepGoingOnCredits: (
    accountId: string,
    on: boolean,
    latest: QuotaSnapshotView | null | undefined,
  ) => void;
  /**
   * What a new snapshot changed for an account that keeps going: its feed
   * lines, said once, and the accounts whose held spent allowance ended
   * because credits answer again.
   */
  noteCredits: (snapshot: QuotaSnapshotView) => { lines: string[]; ended: string[] };
};

export function createOwnAccounts(options: OwnAccountsOptions): OwnAccounts {
  const now = options.now ?? Date.now;
  const antigravity = new AntigravityHome(options.antigravity, {
    ...(options.clientVersion ? { clientVersion: options.clientVersion } : {}),
  });
  const store = createAccountStore(options.paths, {
    ...options.store,
    backends: [...(options.store.backends ?? []), antigravity.backend],
    antigravityOffers: antigravity.offers,
    now,
  });
  const { vault } = store;
  const health = new CredentialHealthService({
    host: {
      listEnabled: () =>
        vault.list().flatMap((account) => (account.enabled ? [{ accountId: account.id }] : [])),
      health: (accountId) => vault.health(accountId, { refresh: true }),
      renew: (accountId, reason) => vault.renew(accountId, reason),
    },
    now,
  });
  return {
    ...store,
    antigravity,
    health,
    allowance: ownAllowance(
      store,
      { ...options.claude, configDir: options.store.claudeConfigDir },
      now,
    ),
  };
}

/**
 * The allowance side of `createOwnAccounts`, over a store already built;
 * a test that keeps its own vault builds it with this alone.
 */
export function ownAllowance(
  store: Pick<AccountStore, "vault" | "served" | "readAccount">,
  claude: OwnClaude,
  now: () => number = Date.now,
): OwnAllowance {
  const { vault, served } = store;
  const unread = new Map<string, ProviderOutcome>();
  const sensedLeft = new Map<string, number>();
  const sensedRoom = new Map<string, SensedRoom>();
  const plans = new PlanWatch();
  const creditsWatch = new CreditsWatch((accountId) => vault.keepsGoingOnCredits(accountId));

  // A Claude account's usage credential is the login in its own config
  // folder, read by that folder's exact Keychain name (`keychainServiceFor`).
  // Every other sensed account resolves through its Pi runtime. Infinitary
  // never mints Anthropic OAuth.
  const resolve = async (
    accountId: string,
    asked?: { allowPrompt?: boolean },
  ): Promise<ManagedAuth | undefined> => {
    const dir = claudeFolderOf(vault, accountId, claude.configDir);
    if (dir === undefined) return vault.resolveForQuota(accountId);
    // Access set up for Claude Code serves no subscription allowance, and
    // its sign-in is not the store's: the store is not read.
    const access = await claude.access();
    if (access) {
      unread.set(accountId, claudeAccessOutcome(access.source));
      return undefined;
    }
    if (!claude.mayAsk) clearKeychainLock(dir);
    const read = await readClaudeStore(dir, {
      keychain: claude.keychain,
      allowPrompt: claude.mayAsk ? asked?.allowPrompt : false,
      ...(claude.mayAsk ? {} : { persistLock: false }),
    });
    vault.noteCredentialRead(
      accountId,
      claudeCredentialStamp(read),
      read.state === "present" ? read.identity : undefined,
    );
    const mapped = claude.mayAsk
      ? managedFromClaudeStore(read)
      : managedFromClaudeStore(read, KEYCHAIN_VALUE_FAILURE_THERE);
    if (mapped.unresolved) unread.set(accountId, mapped.unresolved);
    else unread.delete(accountId);
    return mapped.managed;
  };

  return {
    sensor: (sensorOptions) =>
      createQuotaFetcher({
        auth: {
          accounts: () =>
            vault.list().flatMap((account) => {
              if (!account.enabled) return [];
              const entry = quotaEntryForPiProvider(account.providerId);
              if (!entry?.sensed) return [];
              return [
                {
                  accountId: account.id,
                  accountLabel: account.label,
                  quotaId: entry.quotaId,
                  piId: entry.piId,
                  providerLabel: entry.label,
                },
              ];
            }),
          resolve,
          // A Pi account whose refresh token the provider refused is the
          // lapsed-sign-in proof: the row says sign in again.
          unresolved: (accountId) =>
            unread.get(accountId) ??
            (vault.refreshLapsed(accountId)
              ? { status: "auth_required", windows: [], reason: REFRESH_TOKEN_LAPSED }
              : undefined),
          // The reactive 401 path. Only the computer whose store holds the
          // account renews it, here or ahead of time through `health` (spec
          // §11.2.5). It returns no secret; the credential is resolved again
          // after a rotation.
          renew: async (accountId) => {
            const outcome = await vault.renew(accountId, "vendor_rejected");
            if (outcome.outcome !== "renewed") return { outcome: outcome.outcome };
            const auth = await resolve(accountId);
            return auth
              ? { outcome: "renewed" as const, auth }
              : { outcome: "unreadable" as const };
          },
        },
        http: sensorOptions.http,
        ...(sensorOptions.endpoints ? { endpoints: sensorOptions.endpoints } : {}),
        models: sensorOptions.models ?? (() => []),
        ...(sensorOptions.pushed ? { pushed: sensorOptions.pushed } : {}),
        ...(sensorOptions.overlay ? { overlay: sensorOptions.overlay } : {}),
        loginOf: (accountId) => vault.loginSync(accountId),
        acceptedMark: (accountId) => vault.acceptedMark(accountId),
        savedWait: {
          read: (accountId) => vault.quotaWait(accountId),
          write: (accountId, wait) => vault.setQuotaWait(accountId, wait),
        },
        onAccepted: (accountId, windows, plan) => {
          vault.noteAccepted(accountId);
          // A plan other than the last reading's can change what the account
          // is offered: its list is read now.
          if (plans.changed(accountId, plan)) void store.readAccount(accountId);
          // More left than when the allowance was refused: credits were
          // added, so the hold ends now.
          const left = lowestLeft(windows);
          if (left === undefined) sensedLeft.delete(accountId);
          else sensedLeft.set(accountId, left);
          if (left !== undefined && vault.noteReading(accountId, left))
            sensorOptions.refusalEnded?.(accountId);
          // More usage credits than when a credits-only model was refused: it serves again.
          const room = roomOf(windows);
          sensedRoom.set(accountId, room);
          vault.modelHolds.noteCreditsLeft(accountId, room.creditsLeft);
        },
        now,
      }),
    reading: (refresh) => async (reason) => {
      try {
        return await refresh(reason);
      } finally {
        void served.retryDeferred();
      }
    },
    sensedLeft: (accountId) => sensedLeft.get(accountId),
    sensedRoom: (accountId) => sensedRoom.get(accountId),
    forget: (accountId) => {
      sensedLeft.delete(accountId);
      sensedRoom.delete(accountId);
    },
    noteCutOff: (accountId, cutOff, latest, refusal) =>
      recordOwnCutOff(
        {
          vault,
          sensedLeft: (id) => sensedLeft.get(id),
          sensedRoom: (id) => sensedRoom.get(id),
          ...refusal,
        },
        accountId,
        cutOff,
        latest,
        now(),
      ),
    setKeepGoingOnCredits: (accountId, on, latest) => {
      vault.setKeepGoingOnCredits(accountId, on);
      const row = latest?.providers.find((provider) => provider.accountId === accountId);
      if (on && row?.credits?.state === "available") vault.noteCreditsAvailable(accountId);
    },
    noteCredits: (snapshot) => {
      const change = creditsWatch.observe(snapshot, now());
      return {
        lines: change.lines,
        ended: change.available.filter((accountId) => vault.noteCreditsAvailable(accountId)),
      };
    },
  };
}

/** A refused reading laid over a computer's own meter until its reset, and the meter moving now. */
export type OwnRefusal = {
  refuse: (accountId: string, refused: { windowId: string; resetsAt: number; at: number }) => void;
  refresh: () => void;
};

/**
 * Records a typed cut-off a session met on its account in this computer's
 * store, by the one rule (`recordCutOff`). `sensedLeft` and `sensedRoom`
 * read the sensor's own latest reading before any refusal is laid over it.
 */
function recordOwnCutOff(
  seams: {
    vault: Pick<AccountVault, "get" | "noteCutOff" | "cutOff">;
    sensedLeft: (accountId: string) => number | undefined;
    sensedRoom: (accountId: string) => SensedRoom | undefined;
  } & Partial<OwnRefusal>,
  accountId: string,
  cutOff: CutOff,
  latest: QuotaSnapshotView | null | undefined,
  now = Date.now(),
): void {
  const { vault } = seams;
  recordCutOff(
    {
      providerOf: (id) => vault.get(id)?.providerId,
      latest: () => latest ?? undefined,
      sensedLeft: seams.sensedLeft,
      sensedRoom: seams.sensedRoom,
      hold: (id, held, seen) => vault.noteCutOff(id, held, seen),
      holding: (id) => vault.cutOff(id)?.class === "no_headroom",
      refuse: seams.refuse ?? (() => {}),
      refresh: seams.refresh ?? (() => {}),
    },
    accountId,
    cutOff,
    now,
  );
}

/**
 * The Claude Code config folder a Claude account's login lives in, or
 * nothing for another provider: its own folder, or `terminal` for an
 * account connected before accounts had folders. Locations only, never a
 * credential, and not the vault's account folder, which is bookkeeping.
 */
export function claudeFolderOf(
  vault: AccountVault,
  accountId: string,
  terminal: () => string,
): string | undefined {
  const account = vault.list().find((row) => row.id === accountId);
  if (!account || quotaEntryForPiProvider(account.providerId)?.quotaId !== "claude")
    return undefined;
  const binding = vault.binding(accountId);
  return binding.via === "own-folder" ? binding.configDir : terminal();
}
