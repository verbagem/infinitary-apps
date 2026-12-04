import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import type { AgyScenario } from "../../../tests/helpers/agyStandIn";
import { codingSpec } from "../../../tests/helpers/codingSession";
import {
  placedContractCleanup,
  placedContractWorld,
} from "../../../tests/helpers/placedContractWorld";
import { scratchDir } from "../../../tests/helpers/scratchDirs";
import { CONTRACT_INSTRUCTION, CREWMATE_TASK } from "../../../tests/helpers/sessionContract";
import type { SessionBinding, SessionEvent } from "../session/session";
import { antigravityAvailableModels } from "./antigravityModels";
import { createAntigravitySessionFactory } from "./session";

afterEach(placedContractCleanup);

it("delivers a rolling Antigravity turn through the placed session contract (approved work-computer plan)", async () => {
  const folder = scratchDir("infinitary-placed-agt-contract-");
  const scenario = join(folder, "scenario.json");
  const log = join(folder, "acp.jsonl");
  const [model] = antigravityAvailableModels();
  if (!model) throw new Error("The shipped Antigravity catalog is empty.");
  writeFileSync(
    scenario,
    JSON.stringify({
      models: [model],
      currentModel: model.id,
      resume: true,
      turns: [[{ say: "left" }]],
    } satisfies AgyScenario),
  );
  const binding = { backend: "antigravity", accountId: "acct_google_ai" } satisfies SessionBinding;
  const world = await placedContractWorld({
    binding,
    factory: createAntigravitySessionFactory({
      clientVersion: "0.8.14",
      launch: () => ({
        command: process.execPath,
        args: [join(import.meta.dirname, "../../../tests/helpers/agyStandIn.ts"), scenario, log],
      }),
    }),
  });
  const session = await world.factory.open({
    ...codingSpec({
      binding,
      model,
      owner: CREWMATE_TASK,
      cwd: world.homeDir,
      instructions: CONTRACT_INSTRUCTION,
    }),
    machine: world.machine,
  });
  try {
    const events: SessionEvent[] = [];
    session.subscribe((event) => events.push(event));
    await session.prompt("Which way?");
    expect(events.filter((event) => event.type === "turn_end")).toEqual([
      expect.objectContaining({ taskId: CREWMATE_TASK }),
    ]);
    expect(events.filter((event) => event.type === "turn_failed")).toEqual([]);
    const exchanges = readFileSync(log, "utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
    const opened = exchanges.find((entry) => entry.method === "session/new");
    expect(opened?.params.cwd).toBe(world.homeDir);
    expect(session.modelRef()).toEqual({ id: model.id, provider: model.provider });
  } finally {
    session.dispose();
    await session.closed();
  }
});
