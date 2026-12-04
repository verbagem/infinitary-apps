import type { Card } from "@shared/cards";
import * as m from "@shared/i18n/messages.generated";
import {
  claudeOwnFolderCard,
  claudeOwnFolderCardId,
  claudeSwitchCard,
  claudeSwitchCardId,
} from "../orchestrator/hostCards";

type PlanSide = "work" | "personal";

/**
 * The host's two cards about Claude accounts (docs/claude-client.md):
 *
 * - An account connected before each Claude account kept its own Claude
 *   Code folder still runs on the Terminal's login; one card per account
 *   asks for the one sign-in that moves it into a folder of its own, and
 *   goes once it has moved. Access set up for Claude Code has no sign-in,
 *   so it is never asked.
 * - Work on a Claude account whose allowance ran out moves by itself to a
 *   same-side account with room (`ClaudeRunoutMoves`); work with only the
 *   other side to go to waits there until the reset, and when another
 *   Claude account has allowance, one card offers to move it, and the
 *   captain's click is the move.
 *   Work not yet started that waits because its project's plan side, last
 *   run on the account, has no room is offered on the same card, which
 *   then names the other side's account. It goes when the account serves
 *   again or nothing waits on it.
 *
 * Each is offered once per episode in this process: a card the captain put
 * away is not raised again until its condition ends and comes back. The one
 * exception is the sign-in card: the card is the only way to that sign-in,
 * so a sign-in that leaves the account on the Terminal's login raises it
 * again (`signInEnded`).
 *
 * One runs for each computer, the home and each computer that runs work, by
 * this one rule over that computer's own accounts (`startClaudeAccountCards`):
 * a computer's account is named by its key there (`accountKey`), its cards
 * say where it is, and work never moves to another computer's account.
 */
export type ClaudeAccountCardsOptions = {
  /** That computer's own Claude accounts, each by its id on the home or its key there. */
  accounts: () => readonly { id: string; label: string; enabled: boolean }[];
  /**
   * Where the computer is in a card's words ("on Mac mini"); absent for the
   * home, whose cards name no place.
   */
  where?: () => string | undefined;
  /** The organization the account's client last named (`AccountVault.organizationSync`). */
  organization: (accountId: string) => string | undefined;
  /** Whether the account still runs on the Terminal's login (`AccountBinding` `default-login`). */
  onTerminalLogin: (accountId: string) => boolean;
  /** Whether the account runs on access set up for Claude Code rather than a sign-in. */
  onAccess: (accountId: string) => boolean;
  /** Whether a spent allowance cut the account off (`AccountVault.cutOff` `no_headroom`). */
  spent: (accountId: string) => boolean;
  /** The titles of that computer's started tasks still bound to the account that do not move by themselves. */
  waitingOn: (accountId: string) => string[];
  /**
   * The titles of that computer's work waiting to start because its project's
   * plan side, last run on the account, has no room (`waitingApart`).
   */
  waitingApart: (accountId: string) => string[];
  /** The account that would take the work if the captain moved it (`AccountSelector.roomElsewhere`). */
  roomElsewhere: (fromAccountId: string) => { accountId: string; side?: PlanSide } | undefined;
  planSide: (accountId: string) => PlanSide | undefined;
  cards: {
    raiseHostCard: (card: Omit<Card, "author" | "priority" | "status" | "createdAt">) => unknown;
    withdrawHostCard: (id: string, reason: string) => void;
  };
};

export class ClaudeAccountCards {
  private readonly askedToMove = new Set<string>();
  private readonly offered = new Set<string>();

  constructor(private readonly options: ClaudeAccountCardsOptions) {}

  /** Raise or withdraw each card as the accounts stand now. */
  sync(): void {
    const accounts = this.options.accounts();
    const where = this.options.where?.();
    const label = (id: string) => accounts.find((account) => account.id === id)?.label ?? id;
    for (const account of accounts) {
      const legacy = this.asksToMove(account);
      if (legacy && !this.askedToMove.has(account.id)) {
        this.askedToMove.add(account.id);
        const organization = this.options.organization(account.id);
        this.options.cards.raiseHostCard(
          claudeOwnFolderCard({
            accountId: account.id,
            label: account.label,
            ...(organization ? { organization } : {}),
            ...(where !== undefined ? { where } : {}),
          }),
        );
      } else if (!legacy && this.askedToMove.delete(account.id)) {
        this.options.cards.withdrawHostCard(
          claudeOwnFolderCardId(account.id),
          m.cardClaudeOwnFolderMoved(),
        );
      }
      this.syncSwitch(account.id, account.enabled, label, where);
    }
    // An account removed since takes its cards with it.
    for (const id of [...this.askedToMove]) {
      if (accounts.some((account) => account.id === id)) continue;
      this.askedToMove.delete(id);
      this.options.cards.withdrawHostCard(claudeOwnFolderCardId(id), m.cardClaudeAccountRemoved());
    }
    for (const id of [...this.offered]) {
      if (accounts.some((account) => account.id === id)) continue;
      this.offered.delete(id);
      this.options.cards.withdrawHostCard(claudeSwitchCardId(id), m.cardClaudeAccountRemoved());
    }
  }

  /** The computer left the home: every card it raised goes with it. */
  withdrawAll(): void {
    for (const id of this.askedToMove)
      this.options.cards.withdrawHostCard(claudeOwnFolderCardId(id), m.cardClaudeAccountRemoved());
    for (const id of this.offered)
      this.options.cards.withdrawHostCard(claudeSwitchCardId(id), m.cardClaudeAccountRemoved());
    this.askedToMove.clear();
    this.offered.clear();
  }

  /**
   * A sign-in of the account ended, done or not. One that left it on the
   * Terminal's login - refused as another account, cancelled, timed out -
   * asks again: the card's click answered it, and nothing else offers that
   * sign-in. One that moved it takes its card down.
   */
  signInEnded(accountId: string): void {
    const account = this.options.accounts().find((entry) => entry.id === accountId);
    if (account && this.asksToMove(account)) this.askedToMove.delete(accountId);
    this.sync();
  }

  private asksToMove(account: { id: string; enabled: boolean }): boolean {
    return (
      account.enabled &&
      this.options.onTerminalLogin(account.id) &&
      !this.options.onAccess(account.id)
    );
  }

  private syncSwitch(
    from: string,
    enabled: boolean,
    label: (id: string) => string,
    where: string | undefined,
  ): void {
    const waiting = enabled && this.options.spent(from) ? this.options.waitingOn(from) : [];
    const starting = enabled ? this.options.waitingApart(from) : [];
    if (waiting.length === 0 && starting.length === 0) {
      if (this.offered.delete(from))
        this.options.cards.withdrawHostCard(
          claudeSwitchCardId(from),
          m.cardClaudeSwitchNothingWaits(),
        );
      return;
    }
    if (this.offered.has(from)) return;
    const room = this.options.roomElsewhere(from);
    if (!room) return;
    const side = this.options.planSide(from);
    this.offered.add(from);
    this.options.cards.raiseHostCard(
      claudeSwitchCard({
        from: { id: from, label: label(from) },
        to: { id: room.accountId, label: label(room.accountId) },
        tasks: waiting,
        starting,
        across: side !== undefined && room.side !== undefined && side !== room.side,
        ...(where !== undefined ? { where } : {}),
      }),
    );
  }
}
