import {
  accountIdFromNeedsReauthCard,
  isNeedsReauthRow,
  needsReauthCardId,
  needsReauthCopy,
} from "@shared/credentialHealth";
import type { QuotaSnapshotView } from "@shared/quota";
import { wordedPlace } from "@shared/signIns";
import type { Computer } from "../computers/computers";
import type { CardService } from "../orchestrator/cardService";
import { accountKeyOn, accountOnKey } from "../placed/placedAccounts";

export type NeedsReauthTarget = {
  accountId: string;
  providerName: string;
  accountLabel: string;
  cardId: string;
  copy: string;
};

/**
 * The accounts whose quota row is the terminal re-auth state. One card per
 * account; recovered rows simply drop out of this list.
 */
export function needsReauthTargets(snapshot: QuotaSnapshotView): NeedsReauthTarget[] {
  const targets: NeedsReauthTarget[] = [];
  for (const row of snapshot.providers) {
    if (!isNeedsReauthRow(row) || !row.accountId) continue;
    const accountLabel = row.accountLabel?.trim() || "account";
    targets.push({
      accountId: row.accountId,
      providerName: row.label,
      accountLabel,
      cardId: needsReauthCardId(row.accountId),
      copy: needsReauthCopy(row.label, accountLabel),
    });
  }
  return targets;
}

/**
 * CD-3=A on every computer: the terminal needs_reauth card is raised only
 * from an allowance row that is already auth_required (proof-gated), the
 * home's own or one a computer that runs work said, by the one rule. A
 * computer's account is named by its key there (`accountKey`), so its
 * Sign in starts that computer's sign-in, and its card says where it is.
 * Recovered rows drop the matching card; a computer that has said nothing
 * of its sign-ins yet keeps its cards, and one the home let go takes them
 * with it. A !connected sweep is not proof and must never mint this card -
 * first-run, unknown, and retryable misses stay quiet.
 */
export function syncSignInAgainCards(
  computerIds: readonly string[],
  port: {
    at: (
      deviceId: string | null,
    ) => Pick<Computer, "place"> & { signIns: Pick<Computer["signIns"], "now"> };
  },
  cards: Pick<CardService, "hostCards" | "snapshot">,
): void {
  const computers = [null, ...computerIds].map((deviceId) => {
    const computer = port.at(deviceId);
    return {
      deviceId,
      now: computer.signIns.now(),
      where: computer.place ? wordedPlace(computer.place).where : undefined,
    };
  });
  const wanted = new Set<string>();
  for (const computer of computers) {
    if (!computer.now?.allowance) continue;
    const accounts = computer.now.accounts;
    for (const target of needsReauthTargets(computer.now.allowance)) {
      const key = accountKeyOn(computer.deviceId, target.accountId);
      const cardId = needsReauthCardId(key);
      wanted.add(cardId);
      const label =
        accounts.find((account) => account.id === target.accountId)?.label ?? target.accountLabel;
      cards.hostCards.addAuthDecisionCard(
        cardId,
        target.providerName,
        needsReauthCopy(target.providerName, label, computer.where),
        { restoreAccountId: key },
      );
    }
  }
  for (const card of cards.snapshot()) {
    const key = accountIdFromNeedsReauthCard(card.id);
    if (key === undefined || wanted.has(card.id)) continue;
    const on = accountOnKey(key).deviceId;
    if (computers.some((computer) => computer.deviceId === on && computer.now === null)) continue;
    cards.hostCards.clearAuthDecisionCard(card.id);
  }
}
