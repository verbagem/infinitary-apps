import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ANTIGRAVITY_PROVIDER_ID } from "@shared/antigravity";
import { type PlacedEventRecord, type PlacedSpec, workRequests } from "@shared/work";
import { WORK_SAVE_ORDER } from "@shared/workUpdate";
import { expect, it } from "vitest";
import type { AgyScenario } from "../../../tests/helpers/agyStandIn";
import { scratchDir } from "../../../tests/helpers/scratchDirs";
import { startComputerAccounts } from "../helper/accounts";
import { bindHere, ownAccounts } from "../helper/conversations";
import { PlacedTasks } from "../helper/placedTasks";
import { SessionHost } from "../helper/sessionHost";
import { antigravityAvailableModels } from "./antigravityModels";
import { ANTIGRAVITY_ON_COMPUTERS } from "./placedContract";

it("admits a new Antigravity session only with a compatible home and serving own sign-in; reattaches and defers replay across downgrade (approved work-computer plan)", async () => {
  const root = scratchDir("infinitary-placed-agy-admission-");
  const scenario = join(root, "scenario.json");
  const log = join(root, "acp.jsonl");
  const [model] = antigravityAvailableModels();
  if (!model) throw new Error("The shipped Antigravity catalog is empty.");
  writeFileSync(
    scenario,
    JSON.stringify({
      models: [model],
      currentModel: model.id,
      resume: true,
      turns: [[{ wait: "cancel" }]],
    } satisfies AgyScenario),
  );
  const program = () => ({
    command: process.execPath,
    args: [join(import.meta.dirname, "../../../tests/helpers/agyStandIn.ts"), scenario, log],
  });
  const accounts = await startComputerAccounts({
    dataDir: root,
    clock: false,
    onAllowance: () => {},
    antigravity: { program, launch: program, readUsage: async () => ({ status: "missing" }) },
  });
  let compatible = false;
  const events: PlacedEventRecord[] = [];
  const incompatible: number[] = [];
  const tasks = new PlacedTasks(root);
  const host = new SessionHost({
    tasks,
    homeChanges: () => (compatible ? [ANTIGRAVITY_ON_COMPUTERS] : []),
    factories: { antigravity: accounts.antigravitySessions },
    bind: (binding) => bindHere(binding, accounts),
    accounts: ownAccounts(
      async () => accounts,
      () => {},
    ),
    ask: async (channel, args) => {
      if (channel !== "inf:work:events") throw new Error(`Unexpected helper request: ${channel}`);
      const [{ events: batch }] = workRequests["inf:work:events"].request.parse(args);
      if (!compatible) {
        const unknown = batch.filter(
          ({ event }) => event.type === "turn_ended" && event.state?.backend === "antigravity",
        );
        incompatible.push(...unknown.map(({ seq }) => seq));
        if (unknown.length > 0)
          throw new Error("The old home cannot decode Antigravity session state.");
      }
      events.push(...batch);
      const last = batch.at(-1)?.seq ?? 0;
      return { kept: last, through: last };
    },
  });
  const task = "print-proof";
  const spec: PlacedSpec = {
    binding: { backend: "antigravity" },
    model,
    thinking: { level: "medium" },
    instructions: "Check the print alignment.",
    tools: [],
  };
  const open = (orderId: string, reattach = false) =>
    host.answer("inf:session:open", [
      { orderId, task, spec: { ...spec, ...(reattach ? { reattach } : {}) } },
    ]);
  try {
    compatible = true;
    await expect(open("missing")).rejects.toThrow(/not signed in/i);
    const account = await accounts.vault.add(ANTIGRAVITY_PROVIDER_ID, "oauth", {
      prompt: async () => {
        throw new Error("The existing sign-in must not ask for a code.");
      },
      openExternal: async () => {
        throw new Error("The existing sign-in must not open Google.");
      },
      notify: () => {},
      signal: new AbortController().signal,
    });
    accounts.vault.setEnabled(account.id, false);
    await expect(open("disabled")).rejects.toThrow(/not signed in/i);
    accounts.vault.setEnabled(account.id, true);
    compatible = false;
    await expect(open("older-home")).rejects.toThrow(/update the first mate/i);
    compatible = true;
    const first = await open("open");
    expect(first).toMatchObject({ state: { backend: "antigravity", accountId: account.id } });
    await host.answer("inf:session:prompt", [
      { orderId: "prompt", task, text: "Check the footer alignment." },
    ]);
    await expect
      .poll(
        () => existsSync(log) && readFileSync(log, "utf8").includes('"method":"session/prompt"'),
      )
      .toBe(true);
    accounts.vault.noteCutOff(account.id, { class: "signed_out" });
    const attached = await open("reattach", true);
    expect(attached).toMatchObject({ state: { streaming: true, accountId: account.id } });
    compatible = false;
    expect(await open("older-reattach", true)).toEqual({ needsOpen: true });
    await expect(host.answer(WORK_SAVE_ORDER, [])).rejects.toThrow(/update the first mate/i);
    await host.answer("inf:session:abort", [{ orderId: "stop", task }]);
    await expect
      .poll(() => tasks.outbox(task, 0).find(({ event }) => event.type === "turn_ended")?.seq)
      .toEqual(expect.any(Number));
    expect(events.some(({ event }) => event.type === "turn_ended")).toBe(false);
    await expect(host.answer(WORK_SAVE_ORDER, [])).rejects.toThrow(/update the first mate/i);
    expect(incompatible).toEqual([]);
    compatible = true;
    host.reached();
    await expect
      .poll(() => events.filter(({ event }) => event.type === "turn_ended"))
      .toHaveLength(1);
    expect(events.map(({ seq }) => seq)).toEqual(events.map((_, index) => index + 1));
    await expect(
      host.answer("inf:session:open", [{ orderId: "signed-out", task: "next-print-proof", spec }]),
    ).rejects.toThrow(/not signed in/i);
  } finally {
    await host.close();
    accounts.close();
  }
});
