import { type ComputerSignIns, signInPlace } from "@shared/signIns";
import type { ClaudeComputers } from "../../src/core/accounts/claudeAccountCardsHost";
import {
  AccountSelectors,
  choiceThere,
  SelectionMarks,
  selectorsAttachment,
} from "../../src/core/computers/accountChoice";
import { signInsNowOf } from "../../src/core/computers/deviceComputer";
import type { AccountAttachment } from "../../src/core/orchestrator/crewSupervisorOptions";
import { AccountSelector, type AccountSelectorOptions } from "../../src/core/routing/accountRouter";
import type { PoolChoice } from "../../src/core/routing/computerPool";

/**
 * Every computer's account selector as the home composes it
 * (`HomeRouting.selectors`), for a harness with no home accounts of its
 * own: each computer that runs work chooses over what it last said
 * (`said`), by the one rule, and the home chooses over `home`, or holds no
 * account. A pick is recorded in `decisions` when one is given.
 */
export function computerSelectors(
  said: (deviceId: string) => ComputerSignIns | null | undefined,
  options: {
    now?: () => number;
    decisions?: AccountSelectorOptions["decisions"];
    /** This Mac's own selector, over its vault; absent, one that holds no account. */
    home?: AccountSelector;
  } = {},
): AccountSelectors {
  const now = options.now ?? Date.now;
  const decisions = options.decisions ?? {
    recordAccount: () => 0,
    latestRouting: () => undefined,
  };
  const crossings = new Map<string, string>();
  const home =
    options.home ??
    new AccountSelector({
      pool: {
        list: () => [],
        pinnedAccount: () => undefined,
        connectedSync: () => undefined,
        withheldReason: () => undefined,
        markSelected: () => {},
        planSideSync: () => undefined,
      },
      quota: { latest: () => undefined },
      flagshipAccountId: () => null,
      decisions,
      crossings,
    });
  return new AccountSelectors({
    home,
    said: (deviceId) => said(deviceId) ?? null,
    projectSide: () => undefined,
    decisions,
    marks: new SelectionMarks(now),
    crossings,
    now,
  });
}

/**
 * How a computer's routing pool binds its accounts over one report, as the
 * home binds it (`PlacedAccounts.served`): by that computer's selector.
 */
export function choiceOver(
  deviceId: string,
  signIns: ComputerSignIns | null | undefined,
  now: () => number = Date.now,
): PoolChoice {
  return choiceThere(
    computerSelectors(() => signIns, { now }).over(deviceId, () => signIns),
    signIns,
  );
}

/**
 * The account surface the crew consumes (`AccountAttachment`), as the home
 * wires it (`startHomeCrew`): a start or resume on a computer that runs work
 * asks that computer's selector, one here asks this Mac's.
 */
export function homeAttachment(selectors: AccountSelectors): AccountAttachment {
  return selectorsAttachment(selectors);
}

/**
 * The computer port as the Claude account rules read it, for a harness
 * with no home accounts of its own: each computer that runs work stands as
 * it last said (`said`), read by the port's own adapter (`signInsNowOf`),
 * and is named by `names` (its id when absent).
 */
export function computersSaying(
  said: (deviceId: string) => ComputerSignIns | null | undefined,
  options: { now: () => number; names?: Record<string, string> },
): ClaudeComputers {
  return {
    at: (deviceId) =>
      deviceId === null
        ? { id: null, place: null, signIns: { now: () => ({ accounts: [], allowance: null }) } }
        : {
            id: deviceId,
            place: signInPlace({ name: options.names?.[deviceId] ?? deviceId, onThisMac: false }),
            signIns: {
              now: () => {
                const last = said(deviceId);
                return last ? signInsNowOf(last, options.now()) : null;
              },
            },
          },
  };
}
