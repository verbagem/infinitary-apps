import { describe, expect, it } from "vitest";
import { DEVICE_SETUP_ACTIONS, deviceSetupActions } from "./deviceSetup";
import {
  allowFieldOf,
  forgeSignInHost,
  integrationHostArrival,
  notAllowedAsks,
  openedSection,
  unreadableRowAnswers,
} from "./integrations";
import { signInPlace } from "./signIns";
import { buildRowAlwaysFieldOf, buildRowFieldOf } from "./writeAsk";

// INF-1007 direction A: host cards from before the move reach the new home,
// and a new server handoff retains its explicitly selected kind and address.
describe("forge sign-in arrivals in Integrations", () => {
  it.each([
    "github.com",
    "gitlab.com",
    "gitlab.example.com",
    "github.example.com",
    "gitlab",
    "github-enterprise",
    "google",
  ])("opens Integrations for %s", (signIn) => {
    expect(openedSection({ target: "projects", signIn })).toBe("integrations");
  });
  it("preserves a new server's kind without guessing it from its address", () => {
    expect(integrationHostArrival("gitlab:code.example.com")).toEqual({
      kind: "gitlab",
      host: "code.example.com",
    });
    expect(integrationHostArrival("github-enterprise:code.example.com")).toEqual({
      kind: "github",
      host: "code.example.com",
    });
    expect(openedSection({ target: "projects", signIn: "gitlab:code.example.com" })).toBe(
      "integrations",
    );
    expect(integrationHostArrival("gitlab:../code.example.com")).toBeUndefined();
    expect(openedSection({ target: "projects" })).toBe("projects");
  });
  // The captain: another computer's own GitHub sign-in "should be only in
  // integrations tab", so the card that asks for it lands there too; the
  // host's "Sign in to GitHub on Mac mini" card names the same effect
  // (cardService.hostCards.test.ts).
  it("opens Integrations for another computer's own sign-in, as its setup card names it", () => {
    const actions = deviceSetupActions({
      deviceId: "dev-mini",
      place: signInPlace({ name: "Mac mini", onThisMac: false }),
      reach: "in-reach",
      waitReason: null,
      signIns: {
        providers: [
          {
            id: "openai-codex",
            name: "Codex",
            tier: "subscription",
            authTypes: ["oauth"],
            connected: false,
            billedPerToken: false,
          },
        ],
        accounts: [],
        quota: null,
        forges: { hosts: [{ host: "github.com", name: "GitHub" }], signIns: [] },
      },
      runs: [],
    });
    const github = actions.find((action) => action.id === DEVICE_SETUP_ACTIONS.github)?.effect;
    if (github?.kind !== "open") throw new Error("The setup card offers no GitHub sign-in");
    expect(github.forgeSignInOn).toEqual({ deviceId: "dev-mini", host: "github.com" });
    expect(openedSection(github)).toBe("integrations");
    // The computer's own subscriptions stay in Intelligence, and a project in Projects.
    const elsewhere = actions.flatMap(({ effect }) =>
      effect?.kind === "open" && effect !== github ? [openedSection(effect)] : [],
    );
    expect(elsewhere).toEqual(["subscriptions", "projects"]);
  });
});

describe("the host whose sign-in an integration's row is", () => {
  it("reads GitHub's row as the github.com sign-in and a per-host row as its host", () => {
    expect(forgeSignInHost({ kind: "github" })).toBe("github.com");
    expect(forgeSignInHost({ kind: "gitlab", host: "gitlab.com" })).toBe("gitlab.com");
    expect(forgeSignInHost({ kind: "github-enterprise", host: "github.example.com" })).toBe(
      "github.example.com",
    );
  });
  it.each(["google", "mcp", "inbox", "stand-in"] as const)(
    "reads a %s row as no host's sign-in",
    (kind) => {
      expect(forgeSignInHost({ kind })).toBeUndefined();
    },
  );
});

// INF-7814: a click's answer for an approval card's row is read only as a
// choice the row offers; any other reading names no row, so no write runs
// on it.
describe("the rows of an approval card a click's answers read", () => {
  const answer = (name: string, values: string[], written?: string) => ({
    name,
    values,
    changed: true,
    ...(written ? { written } : {}),
  });

  it("reads an Allow box ticked with its value and unticked with none, and names any other answer", () => {
    const read = [
      answer(allowFieldOf("a"), ["allow"]),
      answer(allowFieldOf("b"), []),
      answer(allowFieldOf("c"), [""]),
      answer(allowFieldOf("d"), ["no"]),
      answer(allowFieldOf("e"), ["allow", "allow"]),
      answer(allowFieldOf("f"), [], "skip this one"),
    ];
    expect(notAllowedAsks(read.slice(0, 2))).toEqual(["b"]);
    expect(unreadableRowAnswers(read, () => [])).toEqual(["c", "d", "e", "f"].map(allowFieldOf));
  });

  // The plan offer's choices as the Outside work items runbook declares
  // them (src/core/runbooks/readerOffers.test.ts owns that list); row "x"
  // is no row the card lists.
  const planChoices = ["start", "later", "welcome", "skip"];
  const offered = (askId: string) => (askId === "x" ? [] : planChoices);

  it("reads an offer row's pick and its From now on box only as the row's offer offers them, and no other question", () => {
    expect(
      unreadableRowAnswers(
        [
          answer(buildRowFieldOf("a"), ["skip"]),
          answer(buildRowFieldOf("b"), []),
          answer(buildRowFieldOf("c"), ["skipp"]),
          answer(buildRowFieldOf("d"), ["start", "later"]),
          answer(buildRowFieldOf("e"), ["welcome"]),
          answer(buildRowFieldOf("x"), ["start"]),
          answer(buildRowAlwaysFieldOf("a"), ["always"]),
          answer(buildRowAlwaysFieldOf("b"), []),
          answer(buildRowAlwaysFieldOf("c"), ["allow"]),
          answer("anything_else", [], "words of the captain's own"),
          answer("scope", ["whatever"]),
        ],
        offered,
      ),
    ).toEqual([
      buildRowFieldOf("c"),
      buildRowFieldOf("d"),
      buildRowFieldOf("x"),
      buildRowAlwaysFieldOf("c"),
    ]);
  });
});
