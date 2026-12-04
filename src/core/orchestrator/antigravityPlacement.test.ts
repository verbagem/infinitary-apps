import type { AccountView } from "@shared/accounts";
import { ANTIGRAVITY_PROVIDER_ID } from "@shared/antigravity";
import { signInPlace } from "@shared/signIns";
import { expect, it } from "vitest";
import { computerSelectors } from "../../../tests/helpers/accountSelectors";
import { fakeCrewmate, setup } from "../../../tests/helpers/crewHarness";
import { ANTIGRAVITY_ON_COMPUTERS } from "../antigravity/placedContract";
import { listsChange } from "../connection/contractChanges";
import { rowsForHome } from "../helper/signIns";
import type { CrewMachines } from "../placed/crewMachines";
import { PlacedAccounts } from "../placed/placedAccounts";

it("allows a placed Antigravity binding only with two compatible peers and a serving local account (approved Antigravity work-computer plan)", async () => {
  const seed = 0xa672f19d;
  let random = seed;
  const pick = (n: number) => {
    random ^= random << 13;
    random ^= random >>> 17;
    random ^= random << 5;
    return (random >>> 0) % n;
  };
  const computer = "mac-mini";
  const model = { provider: ANTIGRAVITY_PROVIDER_ID, id: "gemini-4-neon" };
  const now = Date.parse("2026-12-03T12:00:00Z");
  let rows: AccountView[] = [];
  let there: string[] = [];
  const report = () => ({
    providers: [],
    accounts: rows,
    quota: null,
    served: rows.map((row) => ({
      accountId: row.id,
      models: row.providerId === model.provider ? [model] : [],
    })),
  });
  const selectors = computerSelectors(report, { now: () => now });
  const pool = new PlacedAccounts({
    now: () => now,
    placeOf: () => signInPlace({ name: "Mac mini", onThisMac: false }),
    signIns: async () => report(),
    selectors: () => selectors,
  });
  const machines = {
    listsChange: (_machine, change) => listsChange(there, change),
    served: pool.served.bind(pool),
  } satisfies Pick<CrewMachines, "listsChange" | "served">;
  const { supervisor } = setup(fakeCrewmate(), { machines: machines as CrewMachines });

  for (let sample = 0; sample < 256; sample++) {
    const homeLists = pick(2) === 1;
    const computerLists = pick(2) === 1;
    const enabled = pick(2) === 1;
    const signedOut = pick(2) === 1;
    const provider = pick(2) ? model.provider : "openai-codex";
    const accountId = `acct_${(random >>> 0).toString(16)}`;
    const row: AccountView = {
      id: accountId,
      providerId: provider,
      kind: "subscription_oauth",
      label: provider === model.provider ? "Google AI Pro" : "Personal",
      createdAt: now - 86_400_000,
      enabled,
      connected: true,
      pinned: false,
      ...(signedOut ? { cutOff: { class: "signed_out", since: now } } : {}),
    };
    rows = rowsForHome([row], homeLists ? [ANTIGRAVITY_ON_COMPUTERS] : []);
    there = computerLists ? [ANTIGRAVITY_ON_COMPUTERS] : [];
    const binding = supervisor.placement.placedBinding(computer, model.provider, accountId, model);
    if (homeLists && computerLists && enabled && !signedOut && provider === model.provider) {
      await expect(binding, `seed ${seed}, sample ${sample}`).resolves.toEqual({
        backend: "antigravity",
        accountId,
      });
    } else {
      await expect(binding, `seed ${seed}, sample ${sample}`).rejects.toThrow();
    }
  }
});
