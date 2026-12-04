import { standingCutOff } from "@shared/accounts";
import type { ComputerReach } from "@shared/devices";
import type { ComputerSignIns } from "@shared/signIns";
import { listsChange } from "../connection/contractChanges";
import type { DeviceSignIns } from "../devices/deviceSignIns";
import type { PlacedCopies } from "../placed/placedCopies";
import type { WorkDevices } from "../placed/workDevices";
import type { AccountChange, Computer, SignInsNow } from "./computers";

export type DeviceComputerOptions = {
  signIns: DeviceSignIns;
  /** The one reach value (`reachFrom`). */
  reachOf: (deviceId: string) => ComputerReach;
  /** Its version as its hello said it, with the contract changes it listed; none before hello. */
  versions: Pick<WorkDevices, "version">;
  /** Its working copies, each step an order there. */
  copies: Pick<PlacedCopies, "copiesOn">;
  now: () => number;
};

/**
 * A computer's accounts as they stand now, from what it last said: a
 * spent allowance's cut-off stands until its reset, as the home's own
 * vault lets one go (`AccountVault.cutOff`).
 */
export function signInsNowOf(said: ComputerSignIns, now: number): SignInsNow {
  return {
    accounts: said.accounts.map((row) => ({
      id: row.id,
      providerId: row.providerId,
      label: row.label,
      enabled: row.enabled,
      onTerminalLogin: row.claudeLogin === "terminal",
      onAccess: row.access !== undefined,
      spent: standingCutOff(row, now)?.class === "no_headroom",
      ...(row.organization ? { organization: row.organization } : {}),
      ...(row.planSide ? { planSide: row.planSide } : {}),
    })),
    allowance: said.quota,
  };
}

/**
 * A computer that runs work through the computer port (`./computers.ts`):
 * its sign-ins as it last said them, and each change an order sent there
 * (`DeviceSignIns`, docs/helper.md "Its own sign-ins").
 */
export function deviceComputer(options: DeviceComputerOptions, deviceId: string): Computer {
  const { signIns } = options;
  const said = async () => {
    const last = signIns.lastSaid(deviceId);
    const asOf = signIns.saidAt(deviceId);
    return last && asOf !== undefined ? { signIns: last, asOf } : null;
  };
  return {
    id: deviceId,
    place: signIns.placeOf(deviceId) ?? null,
    reach: () => options.reachOf(deviceId),
    supports: (change) => listsChange(options.versions.version(deviceId)?.changes, change),
    signIns: {
      now: () => {
        const last = signIns.lastSaid(deviceId);
        return last ? signInsNowOf(last, options.now()) : null;
      },
      said,
      fresh: async () => {
        await signIns.refresh(deviceId);
        return said();
      },
      set: async (change) => {
        await setThere(signIns, deviceId, change);
      },
    },
    copies: options.copies.copiesOn(deviceId),
  };
}

function setThere(signIns: DeviceSignIns, deviceId: string, change: AccountChange) {
  switch (change.kind) {
    case "keep-going":
      return signIns.keepGoing(deviceId, change.accountId, change.on);
    case "remove":
      return signIns.signOut(deviceId, change.accountId);
    default:
      return signIns.setAccount(deviceId, change);
  }
}
