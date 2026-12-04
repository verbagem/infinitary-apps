import type { AccountView } from "@shared/accounts";
import type { CrewSpeed } from "@shared/crewSpeed";
import type { ForgesView } from "@shared/forges";
import { backendForProvider, type ProviderView } from "@shared/providers";
import type { QuotaSnapshotView } from "@shared/quota";
import {
  ACCOUNT_LIST_ID_MAX,
  type ComputerForges,
  type ComputerSignIns,
  SERVED_MODELS_MAX,
  servedForHome,
} from "@shared/signIns";
import { claudeReasoningCapabilities } from "../claude/reasoning";
import type { ServedModels } from "../models/servedModels";
import type { AccountVault } from "../pi/accountVault";

/**
 * What one computer holds of its own sign-ins, read where they live: its
 * store, its newest allowance reading and its sign-ins where projects live.
 */
export type SignInsSource = {
  vault: Pick<AccountVault, "views" | "customViews" | "availableModelsByAccount">;
  /** What it can sign in to, with why it cannot (Claude Code not installed). */
  providers: () => ProviderView[];
  /** Its newest allowance reading, each row with its Keep going on credits switch laid over it. */
  allowance: () => QuotaSnapshotView | null;
  /** Its sign-ins where projects live, as a computer reports them; absent, none to say. */
  forges?: () => ComputerForges;
  /**
   * Narrows its account rows for the reader: a computer that runs work
   * leaves out what an older home cannot read (`rowsForHome`). Absent,
   * the rows go whole.
   */
  rows?: (views: AccountView[]) => AccountView[];
  /** An older home must not receive offers from a provider whose contract it cannot read. */
  servedProvider?: (providerId: string) => boolean;
  /** An account's own list at its last read; the report keeps a Codex or Grok account's, which the home's rail narrows by. */
  accountList?: (accountId: string) => readonly string[] | undefined;
  speedCapabilities?: (accountId: string, id: string) => readonly CrewSpeed[] | undefined;
  speedExpiresAt?: (accountId: string, id: string) => number | undefined;
};

/**
 * One computer's sign-ins in the one shape every computer reports them in
 * (docs/helper.md, "A new feature"): a computer that runs work sends it to
 * its home, and the home builds the same shape of itself through the
 * computer port (`./computers.ts`), so a rule reads both the same way.
 */
export async function signInsReport(source: SignInsSource): Promise<ComputerSignIns> {
  const views = await source.vault.views();
  const forges = source.forges?.();
  return {
    providers: source.providers(),
    accounts: source.rows ? source.rows(views) : views,
    quota: source.allowance(),
    ...(forges ? { forges } : {}),
    // Always present, so a reader can tell this computer from one too old to say.
    custom: source.vault.customViews(),
    served: source.vault
      .availableModelsByAccount()
      .filter((row) => source.servedProvider?.(row.providerId) ?? true)
      .map((row) => ({
        accountId: row.accountId,
        ...accountListOf(source, row.accountId, row.providerId),
        models: servedForHome(
          row.providerId,
          row.models.map((model) => {
            if (model.provider === "anthropic-claude")
              return { ...model, reasoningCapabilities: claudeReasoningCapabilities(model.id) };
            const speeds =
              model.provider === "openai-codex"
                ? source.speedCapabilities?.(row.accountId, model.id)
                : undefined;
            const speedsUntil = speeds
              ? source.speedExpiresAt?.(row.accountId, model.id)
              : undefined;
            return {
              ...model,
              ...(speeds && speedsUntil ? { speeds: [...speeds], speedsUntil } : {}),
            };
          }),
        ),
      })),
  };
}

/**
 * A Codex or Grok account's own list, for the home's rail; nothing for any
 * other account. An id the home's reading would refuse (`accountList`'s
 * bounds in src/shared/signIns.ts) is left out here, so one odd id never
 * makes the whole answer unreadable at the home.
 */
function accountListOf(
  source: SignInsSource,
  accountId: string,
  providerId: string,
): { accountList?: string[] } {
  if (backendForProvider(providerId) !== "pi") return {};
  const list = source.accountList?.(accountId);
  if (!list) return {};
  const ids = list.filter((id) => id.length >= 1 && id.length <= ACCOUNT_LIST_ID_MAX);
  return { accountList: ids.slice(0, SERVED_MODELS_MAX) };
}

/**
 * Sign-ins where projects live in the shape a computer reports them: no
 * project counts or flow, which only the home's own window draws.
 */
export function computerForgesOf(view: ForgesView): ComputerForges {
  return {
    signIns: view.signIns.map(({ projects: _here, ...row }) => row),
    hosts: view.hosts,
    ...(view.servers?.length ? { servers: view.servers } : {}),
    ...(view.githubCli ? { githubCli: true } : {}),
  };
}

/** The served models' reads `servedLists` asks of each account. */
export type ServedLists = Pick<ServedModels, "read" | "speeds" | "speedExpiresAt">;

/** What a computer's served models say of each account, as `SignInsSource` reads it. */
export function servedLists(
  served: ServedLists,
): Pick<SignInsSource, "accountList" | "speedCapabilities" | "speedExpiresAt"> {
  return {
    accountList: (accountId) => served.read(accountId)?.models.map((model) => model.id),
    speedCapabilities: (accountId, id) => served.speeds(accountId, id),
    speedExpiresAt: (accountId, id) => served.speedExpiresAt(accountId, id),
  };
}
