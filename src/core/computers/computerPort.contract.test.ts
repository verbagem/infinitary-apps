import type { DeviceView } from "@shared/devices";
import { describe, expect, it } from "vitest";
import { computerContract, LISTED, ownStore } from "../../../tests/helpers/computerContract";
import { DeviceOutOfReachError, type WorkDeviceVersion } from "../connection/connection";
import { CONTRACT_CHANGES } from "../connection/contractChanges";
import { DeviceSignIns } from "../devices/deviceSignIns";
import type { HeldForges } from "../helper/forges";
import { SignInHost } from "../helper/signIns";
import { openInMemoryDatabase } from "../storage/db";
import { SettingsStore } from "../storage/settingsStore";
import type { ComputerCopiesSide } from "./copies";
import { deviceComputer } from "./deviceComputer";
import { homeComputer } from "./homeComputer";

/** No sign-in where projects live, on either side: this suite is about accounts. */
const NO_FORGES = { signIns: [], hosts: [] };

/** No working copy on either side, for the same reason (copies.bounded.test.ts holds them). */
const NO_COPIES: ComputerCopiesSide = {
  list: async () => [],
  status: async () => ({ present: false }),
  keep: async () => null,
  take: async () => {},
  retire: async () => {},
};

/** The computer that runs work said hello on this contract, listing every change. */
const SAID_HELLO: WorkDeviceVersion = {
  contract: "16.0.0",
  takesWork: true,
  changes: [...CONTRACT_CHANGES.names],
};

/** The home's adapter over a store `ownStore` made, with what its upkeep was asked to do. */
async function homeWorld(prefix: string) {
  const { vault, accounts } = await ownStore(prefix);
  const db = openInMemoryDatabase();
  const settings = new SettingsStore(db);
  const told = { modelsChanged: 0 };
  const computer = homeComputer({
    providers: () => [],
    forges: { view: () => ({ ...NO_FORGES, flow: null, ended: null }) },
    vault,
    homeQuota: {
      quota: { latest: () => undefined },
      setKeepGoingOnCredits: (accountId, on) => vault.setKeepGoingOnCredits(accountId, on),
    },
    upkeep: {
      served: {
        forget: () => {},
        refresh: () => undefined,
        read: () => ({ models: LISTED().map((id) => ({ id })), at: 0 }),
        speeds: () => undefined,
        speedExpiresAt: () => undefined,
      },
      settings,
      slots: { forgetProvider: () => {} },
      firstmate: { disconnectAccount: async () => {} },
      sessions: { disconnectAccount: async () => {} },
      emit: () => {
        told.modelsChanged += 1;
      },
    },
    firstRun: () => ({ reconcile: () => {} }),
    now: Date.now,
    copies: NO_COPIES,
  });
  const close = async () => {
    await vault.swept();
    db.close();
  };
  return { computer, vault, settings, told, accounts, close };
}

computerContract("the home's own", async () => {
  const { computer, vault, accounts, close } = await homeWorld("infinitary-computer-port-home-");
  return { world: { computer, vault, close }, accounts };
});

describe("the home's own computer, signing out", () => {
  // A removed flagship un-pins, so the first mate re-derives its account (homeComputer.ts, removeHere).
  it("clears the first mate's account when that account is removed, and says the models changed", async () => {
    const home = await homeWorld("infinitary-computer-port-home-out-");
    try {
      home.settings.setFirstmateAccount(home.accounts.claude);
      await home.computer.signIns.set({ kind: "remove", accountId: home.accounts.claude });
      expect(home.settings.getFirstmateAccount()).toBeNull();
      expect(home.told.modelsChanged).toBe(1);
    } finally {
      await home.close();
    }
  });

  it("keeps the first mate's account when another account is removed", async () => {
    const home = await homeWorld("infinitary-computer-port-home-other-");
    try {
      home.settings.setFirstmateAccount(home.accounts.claude);
      await home.computer.signIns.set({ kind: "remove", accountId: home.accounts.second });
      expect(home.settings.getFirstmateAccount()).toBe(home.accounts.claude);
    } finally {
      await home.close();
    }
  });
});

const MINI: DeviceView = { id: "mini", kind: "work", name: "Mac mini", pairedAt: 1 };

computerContract("a computer that runs work's", async () => {
  const { vault, accounts } = await ownStore("infinitary-computer-port-there-");
  let inReach = true;
  // The link between the two, called directly: the connection is not what this suite is about.
  let signIns: DeviceSignIns | undefined;
  const host = new SignInHost({
    accounts: {
      vault,
      providers: () => [],
      allowance: () => null,
      readAllowance: async () => null,
      accountList: LISTED,
      close: () => {},
    },
    forges: { view: () => NO_FORGES, cancel: () => {} } as unknown as HeldForges,
    tell: async (channel, args) => {
      if (!inReach || !signIns) throw new DeviceOutOfReachError();
      const [said] = args as [never];
      return channel === "inf:work:sign-ins" ? signIns.changed(MINI.id, said) : { ok: true };
    },
    log: () => {},
    homeChanges: () => CONTRACT_CHANGES.names,
  });
  signIns = new DeviceSignIns({
    devices: () => [MINI],
    work: {
      ask: async (_deviceId, channel, args) => {
        if (!inReach) throw new DeviceOutOfReachError();
        return host.answer(channel, args);
      },
      onWorkDevice: () => () => {},
      inReach: () => inReach,
      version: () => SAID_HELLO,
    },
    emit: () => {},
    broadcastEvent: () => {},
  });
  const there = signIns;
  const computer = deviceComputer(
    {
      signIns: there,
      reachOf: () => (inReach ? "in-reach" : "out-of-reach"),
      versions: { version: () => SAID_HELLO },
      copies: { copiesOn: () => NO_COPIES },
      now: Date.now,
    },
    MINI.id,
  );
  return {
    world: {
      computer,
      vault,
      drop: () => {
        inReach = false;
      },
      close: async () => {
        there.dispose();
        await host.close();
      },
    },
    accounts,
  };
});
