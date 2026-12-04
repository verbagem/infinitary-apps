import { isCustomApiProvider } from "@shared/customApi";
import type { ForgesView } from "@shared/forges";
import type { ProviderView } from "@shared/providers";
import { CLAUDE_PROVIDER_ID } from "@shared/providers";
import type { QuotaSnapshotView, RoutingSettings } from "@shared/quota";
import type { AccountVault } from "../pi/accountVault";
import type { AccountChange, Computer, SignInsNow } from "./computers";
import type { ComputerCopiesSide } from "./copies";
import { computerForgesOf, type ServedLists, servedLists, signInsReport } from "./signInsReport";

/**
 * What the home keeps in step with its own accounts, beside the store: the
 * conversations bound to one, its served models, the model slots, routing's
 * pins, the first mate's account and the window's model pickers. A computer
 * that runs work keeps none of these for its own accounts; the home reads
 * its rows back instead.
 */
export type HomeUpkeep = {
  served: ServedLists & {
    forget: (accountId: string) => void;
    refresh: (accountId: string) => unknown;
  };
  settings: {
    getRoutingSettings: () => RoutingSettings;
    setRoutingSettings: (settings: RoutingSettings) => void;
    getFirstmateAccount: () => string | null;
    setFirstmateAccount: (accountId: string | null) => void;
  };
  slots: { forgetProvider: (providerId: string) => void };
  /** These two end the conversations bound to a custom connection before its account goes. */
  firstmate: { disconnectAccount: (accountId: string) => Promise<unknown> };
  sessions: { disconnectAccount: (accountId: string) => Promise<unknown> };
  emit: (channel: "inf:models:changed", payload: { ok: true }) => void;
};

export type HomeComputerOptions = {
  /** What it can sign in to, with why it cannot (`buildProviderViews`). */
  providers: () => ProviderView[];
  forges: { view: () => ForgesView };
  vault: AccountVault;
  homeQuota: {
    quota: { latest: () => QuotaSnapshotView | undefined };
    setKeepGoingOnCredits: (accountId: string, on: boolean) => void;
  };
  upkeep: HomeUpkeep;
  /** Read at each change: the first-run gate starts after the port does. */
  firstRun: () => { reconcile: () => unknown };
  now: () => number;
  /** Its own working copies (`homeCopies`). */
  copies: ComputerCopiesSide;
};

/** The home through the computer port (`./computers.ts`): its own store, called directly. */
export function homeComputer(options: HomeComputerOptions): Computer {
  const said = async () => ({
    signIns: await signInsReport({
      vault: options.vault,
      providers: options.providers,
      allowance: () => options.homeQuota.quota.latest() ?? null,
      forges: () => computerForgesOf(options.forges.view()),
      ...servedLists(options.upkeep.served),
    }),
    asOf: options.now(),
  });
  return {
    id: null,
    place: null,
    reach: () => "here",
    supports: () => true,
    signIns: {
      now: () => nowHere(options),
      said,
      // Its own sign-ins are read in place, so asking now is reading them.
      fresh: said,
      set: (change) => setHere(options, change),
    },
    copies: options.copies,
  };
}

/** The home's own accounts as they stand now, from its store's last reads. */
function nowHere(options: HomeComputerOptions): SignInsNow {
  const { vault } = options;
  return {
    accounts: vault.list().map((account) => {
      const claude = account.providerId === CLAUDE_PROVIDER_ID;
      const organization = claude ? vault.organizationSync(account.id) : undefined;
      const planSide = claude ? vault.planSideSync(account.id) : undefined;
      return {
        id: account.id,
        providerId: account.providerId,
        label: account.label,
        enabled: account.enabled,
        onTerminalLogin: claude && vault.binding(account.id).via === "default-login",
        onAccess: claude && vault.accessSync(account.id) !== undefined,
        spent: vault.heldSpent(account.id),
        ...(organization ? { organization } : {}),
        ...(planSide ? { planSide } : {}),
      };
    }),
    allowance: options.homeQuota.quota.latest() ?? null,
  };
}

async function setHere(options: HomeComputerOptions, change: AccountChange): Promise<void> {
  const { vault, upkeep } = options;
  switch (change.kind) {
    case "rename":
      vault.rename(change.accountId, change.label);
      modelsChanged(upkeep);
      return;
    case "set-enabled": {
      const { accountId, enabled } = change;
      vault.setEnabled(accountId, enabled);
      if (enabled && isCustomApiProvider(vault.get(accountId)?.providerId ?? ""))
        await vault.runtimeFor(accountId);
      if (enabled) void upkeep.served.refresh(accountId);
      void options.firstRun().reconcile();
      modelsChanged(upkeep);
      return;
    }
    case "pin":
      vault.setPin(change.providerId, change.accountId);
      return;
    case "keep-going":
      options.homeQuota.setKeepGoingOnCredits(change.accountId, change.on);
      return;
    case "remove":
      return removeHere(options, change.accountId);
  }
}

async function removeHere(options: HomeComputerOptions, accountId: string): Promise<void> {
  const { vault, upkeep } = options;
  const removed = vault.get(accountId);
  const custom = isCustomApiProvider(removed?.providerId ?? "");
  if (custom) {
    vault.customClose(accountId);
    await upkeep.firstmate.disconnectAccount(accountId);
    await upkeep.sessions.disconnectAccount(accountId);
  }
  await vault.remove(accountId);
  upkeep.served.forget(accountId);
  if (custom && removed) {
    upkeep.slots.forgetProvider(removed.providerId);
    const routing = upkeep.settings.getRoutingSettings();
    upkeep.settings.setRoutingSettings({
      ...routing,
      pins: routing.pins.filter((pin) => pin.provider !== removed.providerId),
    });
  }
  modelsChanged(upkeep);
  // A removed flagship un-pins; the agent re-derives at the next idle
  // boundary and announces the move.
  if (!custom && upkeep.settings.getFirstmateAccount() === accountId)
    upkeep.settings.setFirstmateAccount(null);
  void options.firstRun().reconcile();
}

/** Tells the window and the pickers that the models on offer changed. */
function modelsChanged(upkeep: HomeUpkeep): void {
  upkeep.emit("inf:models:changed", { ok: true });
}
