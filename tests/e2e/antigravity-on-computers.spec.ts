import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { antigravityAvailableModels } from "../../src/core/antigravity/antigravityModels";
import { readUsageReport } from "../../src/core/antigravity/antigravityUsage";
import { ANTIGRAVITY_CONTROL_PROFILE } from "../../src/core/antigravity/session";
import { DevicePairing } from "../../src/core/devices/pairing";
import { startComputerAccounts } from "../../src/core/helper/accounts";
import { joinHome } from "../../src/core/helper/join";
import { startSignIns } from "../../src/core/helper/signIns";
import { hostEnv } from "../../src/core/hostEnv";
import { PI_CONTROL_PROFILE } from "../../src/core/pi/controlProfile";
import type { SessionResume } from "../../src/core/session/session";
import { seedTask } from "../../src/core/tasks/seedTask";
import { ANTIGRAVITY_PROVIDER_ID } from "../../src/shared/antigravity";
import { deviceSetupTitle } from "../../src/shared/deviceSetup";
import * as m from "../../src/shared/i18n/messages.generated";
import { signInPlace } from "../../src/shared/signIns";
import { claimedPort } from "../helpers/claimedPort";
import { codingSpec } from "../helpers/codingSession";
import { startPlacedHome } from "../helpers/placedHome";
import { scratchDir } from "../helpers/scratchDirs";
import { agyHome, standInAgy } from "./agyStandIn";
import { startHelper } from "./helperRun";
import { launchApp } from "./launch";
import { resizeWindow } from "./layout";
import { heroShot, regionShot } from "./pictures";
import { endRunWork, homes, ME, pairings, user, work } from "./runWork";
import { shownCard } from "./stack";
import { pressKey } from "./windowKeys";

const COMPUTER = "Mac mini";
const LINK = "https://accounts.google.com/o/oauth2/auth?access_type=offline&client_id=agy";
const CODE = "4/0Abc-stand-in-code";
const TIER = "Google AI Pro";

test.afterEach(endRunWork);

// Approved Antigravity work-computer plan: reuse an existing sign-in, or pass
// Google's link and code through Settings, and show the work computer's meter.
for (const signedIn of [true, false]) {
  test(`a paired computer ${signedIn ? "reuses its Antigravity sign-in" : "receives Google's code from home"}`, async () => {
    test.setTimeout(120_000);
    const worker = user();
    const agy = standInAgy({
      acp: signedIn ? { tier: TIER, turns: [] } : { auth: "required", turns: [] },
      login: {
        stdout: `Open this link in a browser to log in with Google:\n\n  ${LINK}\n\nThen paste the authorization code, or the full URL of the page you land on, and press Enter:\n`,
        readCode: true,
      },
      print: { stdout: readFileSync("tests/fixtures/antigravity/usage-report.json", "utf8") },
    });
    agyHome(agy)(worker.homeDir);
    const launched = await launchApp({ withMockProvider: true });
    try {
      const { app, page } = launched;
      await app.evaluate(({ shell }) => {
        const state = globalThis as unknown as { opened: string[] };
        state.opened = [];
        shell.openExternal = async (url) => {
          state.opened.push(url);
        };
      });
      const opened = () =>
        app.evaluate(() => (globalThis as unknown as { opened: string[] }).opened);
      const invite = await page.evaluate(() => window.infinitary.devices.invite({ kind: "work" }));
      const joined = await joinHome({
        text: invite.link,
        dataDir: worker.dataDir,
        io: { say: () => {}, ask: async () => "yes" },
        device: { name: COMPUTER, user: { name: "builder", uid: ME.uid + 1 } },
        timeoutMs: 5_000,
      });
      if (!joined.ok) throw new Error(joined.reason);
      const program = () => ({ command: join(worker.homeDir, ".local", "bin", "agy"), args: [] });
      const started = startHelper({
        dataDir: worker.dataDir,
        say: () => {},
        signIns: (options) =>
          startSignIns({
            ...options,
            accounts: (accountOptions) =>
              startComputerAccounts({
                ...accountOptions,
                claude: { available: () => false },
                clock: false,
                antigravity: {
                  program,
                  readUsage: () =>
                    readUsageReport({
                      env: hostEnv({ HOME: worker.homeDir }),
                      launch: () => ({
                        ...program(),
                        args: ["-p", "/usage", "--output-format", "json"],
                      }),
                    }),
                },
              }),
          }),
      });
      if (!started.ok) throw new Error(started.reason);
      try {
        const setup = deviceSetupTitle(
          signInPlace({ name: COMPUTER, user: "builder", onThisMac: true }),
        );
        await expect(shownCard(page, setup)).toBeVisible({ timeout: 25_000 });
        await page.getByRole("button", { name: "Not now", exact: true }).click();
        await resizeWindow(app, page, { width: 1280, height: 1000 });
        await page.getByRole("button", { name: "Settings", exact: true }).click();
        await page.getByRole("tab", { name: "Intelligence", exact: true }).click();
        const group = page.locator(`[data-device-sign-ins="${joined.grant.deviceId}"]`);
        const chip = group.locator(`[data-connect-provider="${ANTIGRAVITY_PROVIDER_ID}"]`);
        await expect(chip).toBeVisible({ timeout: 25_000 });
        await pressKey(chip, "Enter");
        const warning = group.locator(`[data-sign-in-warning="${ANTIGRAVITY_PROVIDER_ID}"]`);
        await expect(warning).toContainText(m.accountsAntigravityWarningRuns({ here: "Builder" }));
        await regionShot(group, test.info().outputPath("antigravity-terms.png"));
        await pressKey(
          warning.getByRole("button", { name: m.accountsAntigravitySignInGo() }),
          "Enter",
        );
        if (!signedIn) {
          const code = group.getByPlaceholder(m.settingsDevicesSignInsPasteCode());
          await expect(code).toBeVisible();
          await regionShot(group, test.info().outputPath("antigravity-code.png"));
          await group.getByRole("button", { name: m.settingsDevicesSignInsOpenLink() }).click();
          await expect.poll(opened).toEqual([LINK]);
          await code.fill(CODE);
          await pressKey(code, "Enter");
          await expect.poll(() => agy.log().flatMap((entry) => entry.code ?? [])).toEqual([CODE]);
        }
        const signIns = () => page.evaluate(() => window.infinitary.devices.signIns());
        await expect
          .poll(async () => {
            const rows = await signIns();
            const device = rows.find((row) => row.deviceId === joined.grant.deviceId);
            const account = device?.signIns?.accounts.find(
              (row) => row.providerId === ANTIGRAVITY_PROVIDER_ID,
            );
            const meter = device?.signIns?.quota?.providers.find(
              (row) => row.accountId === account?.id,
            );
            return meter?.windows.map((window) => [
              window.id,
              Math.round(window.percentRemaining ?? -1),
            ]);
          })
          .toEqual([["seven_day", 98]]);
        if (signedIn) {
          expect(await opened()).toEqual([]);
          expect(agy.log().filter((entry) => entry.args?.includes("--login"))).toEqual([]);
          await expect(group.getByText(TIER, { exact: true })).toBeVisible();
          const dir = process.env.INFINITARY_ANTIGRAVITY_EVIDENCE;
          if (dir)
            await heroShot(app, page, { region: group, name: "antigravity-on-computers", dir });
        }
        await regionShot(group, test.info().outputPath("antigravity-account.png"));
      } finally {
        await started.run.stop();
      }
    } finally {
      await launched.close();
    }
  });
}

// Approved Antigravity work-computer plan: the session belongs to the work
// computer and reopens from its own provider token, not a home sign-in.
test("a Gemini crewmate resumes on the work computer and its signed-out account stops serving", async () => {
  test.setTimeout(120_000);
  const worker = user();
  const [model] = antigravityAvailableModels();
  if (!model) throw new Error("No shipped Antigravity model.");
  const agy = standInAgy({
    acp: {
      models: [model],
      currentModel: model.id,
      resume: true,
      turns: [[{ say: "The print alignment is correct." }], [{ signedOut: true }]],
    },
    print: { stdout: readFileSync("tests/fixtures/antigravity/usage-report.json", "utf8") },
  });
  agyHome(agy)(worker.homeDir);
  const userData = scratchDir("infinitary-paired-antigravity-home-");
  const port = await claimedPort();
  const pairing = new DevicePairing({
    dir: join(userData, "devices"),
    onProblem: () => {},
    ownUid: ME.uid + 1,
  });
  pairings.push(pairing);
  const home = startPlacedHome({
    userData,
    port,
    pairing: () => pairing,
    now: Date.now,
    binding: { backend: "antigravity", accountId: "home-google-ai" },
    profiles: { pi: PI_CONTROL_PROFILE, antigravity: ANTIGRAVITY_CONTROL_PROFILE },
  });
  homes.push(home);
  await home.listen();
  const { link } = pairing.invite({ kind: "work", at: `127.0.0.1:${port}` });
  await home.settled();
  expect(await work(["join", link], worker.env, "yes\n").exited).toBe(0);
  const deviceId = pairing.list()[0]?.id ?? "";
  const running = work(["run"], worker.env);
  const owner = "task-print-alignment";
  seedTask(home.tasks, { id: owner, title: "Check print alignment", status: "running", deviceId });
  const ready = () => expect.poll(() => home.placed.ready(deviceId, owner)).toBe(true);
  await ready();
  await home.signIns.start(deviceId, ANTIGRAVITY_PROVIDER_ID, "oauth");
  await expect
    .poll(async () => (await home.placed.served(deviceId)).accounts.has(model.provider))
    .toBe(true);
  const binding = await home.supervisor.placement.placedBinding(deviceId, model.provider);
  expect(binding).toMatchObject({ backend: "antigravity" });
  expect(binding.accountId).not.toBe("home-google-ai");
  const open = async (resume?: SessionResume) => {
    const factory = home.placed.factories(deviceId)?.antigravity;
    if (!factory)
      throw new Error("The paired work computer did not offer the Antigravity factory.");
    return factory.open({
      ...codingSpec({ binding, owner, cwd: userData, model, ...(resume ? { resume } : {}) }),
      machine: deviceId,
    });
  };
  await home.placed.prepare(deviceId, owner, null);
  const session = await open();
  await session.prompt("Check the alignment of the print proof.");
  const resume = session.resume();
  expect(resume).toEqual({ backend: "antigravity", sessionId: expect.any(String) });
  running.child.kill("SIGTERM");
  expect(await running.exited).toBe(0);
  await expect.poll(() => home.devices.inReach(deviceId)).toBe(false);
  work(["run"], worker.env);
  await ready();
  const resumed = await open(resume);
  expect(resumed.resume()).toEqual(resume);
  expect(agy.log().some((entry) => entry.method === "session/resume")).toBe(true);
  await resumed.prompt("Check the next page.").catch(() => {});
  await expect
    .poll(() => home.placed.cutOffOf(`${binding.accountId}@${deviceId}`)?.class)
    .toBe("signed_out");
  await expect(home.supervisor.placement.placedBinding(deviceId, model.provider)).rejects.toThrow();
});
