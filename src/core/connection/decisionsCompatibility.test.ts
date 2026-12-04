import {
  DEFAULT_DECISIONS,
  type DecisionsView,
  decisionOfferingSchema,
  decisionProviderViewSchema,
  decisionsViewSchema,
} from "@shared/decisions";
import { expect, it } from "vitest";
import { z } from "zod";
import { DECISION_CHECKS, DECISION_PROVIDERS, decisionsFor } from "./cardCompatibility";

// Intent: the contract rule that a new member of a closed set breaks an
// older strict view - a view from before `decision-providers` reads the
// Decisions view in the shape it knows, and a current view reads it whole.
const go: DecisionsView = {
  settings: {
    ...DEFAULT_DECISIONS,
    answerer: { kind: "provider", provider: "opencode-go", model: "jev-1.14" },
    egress: { "opencode-go": { enabled: true, consentedVersion: 2 } },
  },
  stateVersion: 1,
  providers: [
    {
      provider: "opencode-go",
      models: [{ id: "jev-1.14", name: "Jev 1.14", vendor: "TypeSafe", inputPrice: 0.042 }],
      state: "ready",
      consented: true,
      last: null,
    },
  ],
  natives: [],
};

/** The Decisions view as a home before `decision-providers` sent it, read as strictly as that view read it. */
const olderViewSchema = decisionsViewSchema.omit({ providers: true }).extend({
  settings: decisionsViewSchema.shape.settings.extend({
    answerer: decisionsViewSchema.shape.settings.shape.answerer.refine(
      (answerer) => answerer.kind !== "provider",
    ),
  }),
});

it("answers an older view on every Decisions channel in the shape it reads strictly", () => {
  for (const channel of [
    "inf:settings:decisions",
    "inf:settings:decisions:set",
    "inf:decisions:key:set",
    "inf:decisions:key:remove",
    "inf:decisions:use:set",
  ]) {
    const older = decisionsFor(channel, go, []) as DecisionsView;
    expect(olderViewSchema.safeParse(older).success).toBe(true);
    expect(older.settings.answerer).toEqual({ kind: "adapted", offering: "auto" });
  }
});

it("answers a current view, and every other channel, unchanged", () => {
  expect(decisionsFor("inf:settings:decisions", go, [DECISION_PROVIDERS, DECISION_CHECKS])).toBe(
    go,
  );
  expect(decisionsFor("inf:settings:look", go, [])).toBe(go);
});

// Intent: plan part offer-checked (INF-8891) - the set call answering with the
// test question's outcome is a contract change, and a view from before it
// reads the answer strictly and sees the setting unchanged after a refusal.
it("answers a view from before decision-checks without the test question's outcome", () => {
  const refused: DecisionsView = {
    ...go,
    providers: [
      {
        provider: "openrouter",
        models: [
          { id: "typesafe/jev-1.13", name: "Jev 1.13", vendor: "TypeSafe", inputPrice: 0.042 },
          {
            id: "respan/span-01",
            name: "Span-01",
            vendor: "Respan",
            inputPrice: 0.02,
            refused: true,
          },
        ],
        state: "ready",
        consented: true,
        last: null,
        check: { model: "respan/span-01", outcome: "refused", reason: "refused" },
      },
    ],
  };
  /** The Decisions view as a home before `decision-checks` sent it, read as strictly. */
  const beforeChecks = decisionsViewSchema.extend({
    providers: z
      .array(
        decisionProviderViewSchema.omit({ check: true }).extend({
          models: z.array(decisionOfferingSchema.omit({ refused: true })),
        }),
      )
      .optional(),
  });
  const older = decisionsFor("inf:settings:decisions:set", refused, [
    DECISION_PROVIDERS,
  ]) as DecisionsView;
  expect(beforeChecks.safeParse(older).success).toBe(true);
  expect(older.settings.answerer).toEqual(go.settings.answerer);
  expect(older.providers?.[0]?.models.map((model) => model.id)).toEqual([
    "typesafe/jev-1.13",
    "respan/span-01",
  ]);
  expect(beforeChecks.safeParse(refused).success).toBe(false);
});
