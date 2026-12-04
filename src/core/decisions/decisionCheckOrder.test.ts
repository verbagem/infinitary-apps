import {
  DEFAULT_DECISIONS,
  type DecisionQuestion,
  type DecisionRefusals,
  type DecisionsSettings,
  decisionProviderPick,
} from "@shared/decisions";
import { DECISION_APPROVAL_VERSION } from "@shared/decisionUses";
import { expect, it } from "vitest";
import {
  type DecisionModel,
  DecisionModels,
  type DecisionRun,
  failedAnswer,
} from "./decisionModel";

/**
 * Two rules (INF-8891, check on pick; docs/decision-models.md, "The test
 * question"):
 * 1. A provider decision model becomes the answerer only after its test
 *    question came back a choice.
 * 2. A write the person makes while a pick's test question is out wins: that
 *    question's answer, coming back later, never changes the answerer.
 * A bounded check: every schedule of up to three writes and the order their
 * checks come back, run on the real `DecisionModels`, with only the
 * provider's reply stood in. The hard cases are orders, but every order up to
 * this bound runs on the real code here, so no separate spec of the design is
 * written.
 */

const PROVIDER = "openrouter";
// What each model's check comes back as: the reasons are those
// `ProviderDecisionModel` gives a 200 non-choice, a 4xx and a 429.
const REPLIES: Record<string, "answered" | "schema" | "refused" | "rate-limited"> = {
  "typesafe/jev-1.13": "answered",
  "jaredpalmer/kev-4b": "schema",
  "respan/span-01": "refused",
  "openai/gpt-6-luna-decision": "rate-limited",
};

type Op = { label: string; answerer: DecisionsSettings["answerer"]; consented: boolean };

const OPS: Op[] = [
  ...Object.keys(REPLIES).map((model) => ({
    label: `pick ${model}`,
    answerer: { kind: "provider" as const, provider: PROVIDER, model },
    consented: true,
  })),
  {
    label: "pick typesafe/jev-1.13 unapproved",
    answerer: { kind: "provider", provider: PROVIDER, model: "typesafe/jev-1.13" },
    consented: false,
  },
  { label: "pick own models", answerer: DEFAULT_DECISIONS.answerer, consented: true },
];

type Step = { issue: number } | { resolve: number };

const MAX_OPS = 3;

/** Every interleaving of issuing up to MAX_OPS ops and their checks coming back. */
function schedules(): Step[][] {
  const out: Step[][] = [];
  const walk = (steps: Step[], issued: number[], pending: number[]) => {
    out.push(steps);
    if (issued.length < MAX_OPS)
      for (let op = 0; op < OPS.length; op++)
        walk([...steps, { issue: op }], [...issued, op], [...pending, issued.length]);
    for (const call of pending)
      walk(
        [...steps, { resolve: call }],
        issued,
        pending.filter((other) => other !== call),
      );
  };
  walk([], [], []);
  return out;
}

function reply(model: string, questions: Record<string, DecisionQuestion>): DecisionRun {
  const kind = REPLIES[model];
  return {
    answers: Object.fromEntries(
      Object.entries(questions).map(([id, question]) => [
        id,
        kind === "answered"
          ? { value: "color", outcome: "answered" as const, version: "dc1-x", source: model }
          : failedAnswer(question, kind ?? "provider", "dc1-x", model),
      ]),
    ),
    usage: [],
  };
}

const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

it("turns a provider model on only once its test question came back a choice, and a later write wins over a question still out", async () => {
  // Steps where a provider model did become the answerer, and where an
  // answered question came back after a later write: without them either
  // rule would hold only because its case never came up.
  let turnedOn = 0;
  let overtaken = 0;
  for (const schedule of schedules()) {
    let saved: DecisionsSettings = DEFAULT_DECISIONS;
    let refusals: DecisionRefusals = {};
    const asked: { model: string; done: () => void }[] = [];
    const service = new DecisionModels({
      settings: {
        getDecisions: () => saved,
        setDecisions: (next) => {
          saved = next;
        },
        getDecisionUses: () => ({}),
        setDecisionUses: () => {},
      },
      adapted: {
        id: "adapted",
        native: false,
        decide: async () => ({ answers: {}, usage: [] }),
      },
      providers: {
        signedIn: () => [
          {
            provider: PROVIDER,
            models: Object.keys(REPLIES).map((id) => ({
              id,
              name: id,
              vendor: "x",
              inputPrice: 0,
            })),
          },
        ],
        refusals: {
          get: () => refusals,
          set: (next) => {
            refusals = next;
          },
        },
        create: (_provider, model): DecisionModel => ({
          id: PROVIDER,
          native: true,
          decide: (_caller, _state, questions) =>
            new Promise((resolve) => {
              asked.push({ model, done: () => resolve(reply(model, questions)) });
            }),
        }),
      },
    });
    // Which issued op each sent check belongs to, so `resolve` names a call.
    const calls: number[] = [];
    let issued = 0;
    const answered = new Set<string>();
    for (const step of schedule) {
      const before = decisionProviderPick(saved.answerer)?.model;
      const answererBefore = saved.answerer;
      let cameBack: string | undefined;
      let laterWrite = false;
      if ("issue" in step) {
        const op = OPS[step.issue] as Op;
        const sentBefore = asked.length;
        void service.setSettings({
          ...saved,
          answerer: op.answerer,
          egress: {
            ...saved.egress,
            [PROVIDER]: op.consented
              ? { enabled: true, consentedVersion: DECISION_APPROVAL_VERSION }
              : { enabled: false, consentedVersion: -1 },
          },
        });
        await flush();
        if (asked.length > sentBefore) calls.push(issued);
        issued += 1;
      } else {
        const index = calls.indexOf(step.resolve);
        // An op that sent no check (own models, unapproved, the same pick) has nothing to resolve.
        if (index < 0) continue;
        const call = asked[index];
        calls[index] = -1;
        laterWrite = issued - 1 > step.resolve;
        if (call) {
          call.done();
          if (REPLIES[call.model] === "answered") {
            answered.add(call.model);
            cameBack = call.model;
          }
        }
        await flush();
      }
      const after = decisionProviderPick(saved.answerer)?.model;
      const where = schedule.map((s) => ("issue" in s ? OPS[s.issue]?.label : `back ${s.resolve}`));
      if (after !== undefined && after !== before) {
        expect(cameBack, `became ${after} at ${JSON.stringify(where)}`).toBe(after);
        turnedOn += 1;
      }
      if (after !== undefined) expect(answered.has(after), JSON.stringify(where)).toBe(true);
      if (cameBack && laterWrite) {
        expect(
          saved.answerer,
          `overtaken answer moved the pick at ${JSON.stringify(where)}`,
        ).toEqual(answererBefore);
        overtaken += 1;
      }
    }
  }
  expect(turnedOn).toBeGreaterThan(0);
  expect(overtaken).toBeGreaterThan(0);
});
