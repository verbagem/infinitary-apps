import { STUB_OPEN_ISSUE } from "../githubStub";
import type { Scenario } from "../mockProvider";
import { calledTool, sinceLastUser } from "../providerRequest";

/**
 * A rule's standing answers to offers to start work (INF-7712's approved plan,
 * part 3; docs/automation.md, "Standing answers to offers to start work"): the
 * rule's run files an unsafe data reader on meterlab, which proposes one
 * reproduce step and one plan for the stand-in's open issue.
 */

/** The rule's prompt; the first mate's scheduled turn carries it. */
export const STANDING_ROUND = {
  prompt: "Read meterlab's waiting issues and propose work for each",
  title: "Read meterlab's waiting issues",
  goal: `Read https://github.com/octo/meterlab/issues/${STUB_OPEN_ISSUE} and propose the work it needs.`,
} as const;

export const STANDING_REPRODUCE = {
  title: "Reproduce the meter's stuck reading",
  goal: "The meter's reading updates within a minute after the meter wakes from sleep.",
  why: "The issue's reporter sees the same reading for an hour after the meter wakes.",
  issue: STUB_OPEN_ISSUE,
  start_as: "reproduce",
} as const;

export const STANDING_PLAN = {
  title: "Plan a wake-up check for the meter",
  goal: "The meter checks its reading once it wakes, before it shows one.",
  why: "The issue's reporter asks for the meter to notice a stale reading itself.",
  issue: STUB_OPEN_ISSUE,
  start_as: "plan",
} as const;

/**
 * The plan the reader proposes once it hears the captain kept the first one
 * for later: a later offer of the same kind, which the rule's kept answer files.
 */
export const STANDING_PLAN_AFTER = {
  title: "Plan a stale-reading warning for the meter",
  goal: "The meter warns that its reading is stale until it reads again.",
  why: "The issue's reporter could not tell the reading was an hour old.",
  issue: STUB_OPEN_ISSUE,
  start_as: "plan",
} as const;

/** The first mate's scheduled turn files the round's reader on meterlab. */
export const standingRoundFirstmate: Scenario =
  () =>
  ({ body, isFirstmate, wantsStream }) => {
    if (!isFirstmate || !wantsStream) return undefined;
    const { user, results } = sinceLastUser(body);
    if (!user.includes(STANDING_ROUND.prompt)) return undefined;
    if (results.length) return { text: "Filed the round's reader." };
    return {
      calls: [
        {
          name: "create_task",
          args: {
            title: STANDING_ROUND.title,
            goal: STANDING_ROUND.goal,
            user_words: STANDING_ROUND.prompt,
            repo_id: "repo-meterlab",
            blocked_by: [],
            start_policy: "when-ready",
            side_effect: true,
            unsafe_data_reader: true,
            constraints: [{ kind: "read-only" }],
          },
        },
      ],
    };
  };

/**
 * The round's reader proposes the reproduce step, then the plan, then reports;
 * told the captain filed the plan, it proposes one more plan, then ends.
 */
export const standingRoundReader: Scenario =
  () =>
  ({ body, isFirstmate, wantsStream }) => {
    if (isFirstmate || !wantsStream || !body.includes(STANDING_ROUND.goal)) return undefined;
    const { user, results, tail } = sinceLastUser(body);
    if (calledTool(tail, "report")) return { text: "Done." };
    if (user.includes(`the captain filed your Offer row "${STANDING_PLAN.title}"`))
      return results.length
        ? { text: "Proposed one more plan." }
        : { calls: [{ name: "file_followup", args: STANDING_PLAN_AFTER }] };
    if (!user.includes(STANDING_ROUND.goal)) return undefined;
    const row = [STANDING_REPRODUCE, STANDING_PLAN][results.length];
    if (row) return { calls: [{ name: "file_followup", args: row }] };
    return {
      calls: [
        {
          name: "report",
          args: { text: results.join("\n---\n"), summary: "Proposed two steps." },
        },
      ],
    };
  };

/**
 * A round of two readers whose plans the rule files for later: each proposes
 * five plans, so the round's ten offers pass the card's worth by two.
 */
export const PAIR_ROUND = {
  prompt: "Read meterlab's waiting ideas in two halves and propose a plan for each",
  readers: [
    {
      title: "Read meterlab's first half of waiting ideas",
      goal: `Read the first half of the ideas on https://github.com/octo/meterlab/issues/${STUB_OPEN_ISSUE} and propose a plan for each.`,
    },
    {
      title: "Read meterlab's second half of waiting ideas",
      goal: `Read the second half of the ideas on https://github.com/octo/meterlab/issues/${STUB_OPEN_ISSUE} and propose a plan for each.`,
    },
  ],
  plansEach: 5,
} as const;

/** The plan a pair reader proposes `n`-th, from 1. */
export function pairPlan(reader: number, n: number) {
  return {
    title: `Plan idea ${n} of half ${reader + 1} for the meter`,
    goal: `The meter offers idea ${n} of half ${reader + 1} once it is planned.`,
    why: `The issue's reporter lists idea ${n} in half ${reader + 1} of their ideas.`,
    issue: STUB_OPEN_ISSUE,
    start_as: "plan",
  } as const;
}

/** The first mate's scheduled turn files the round's two readers on meterlab. */
export const pairRoundFirstmate: Scenario =
  () =>
  ({ body, isFirstmate, wantsStream }) => {
    if (!isFirstmate || !wantsStream) return undefined;
    const { user, results } = sinceLastUser(body);
    if (!user.includes(PAIR_ROUND.prompt)) return undefined;
    if (results.length) return { text: "Filed the round's readers." };
    return {
      calls: PAIR_ROUND.readers.map((reader) => ({
        name: "create_task",
        args: {
          title: reader.title,
          goal: reader.goal,
          user_words: PAIR_ROUND.prompt,
          repo_id: "repo-meterlab",
          blocked_by: [],
          start_policy: "when-ready",
          side_effect: true,
          unsafe_data_reader: true,
          constraints: [{ kind: "read-only" }],
        },
      })),
    };
  };

/** Each pair reader proposes its five plans, one call at a time, then reports. */
export const pairRoundReader: Scenario =
  () =>
  ({ body, isFirstmate, wantsStream }) => {
    if (isFirstmate || !wantsStream) return undefined;
    const reader = PAIR_ROUND.readers.findIndex((one) => body.includes(one.goal));
    if (reader < 0) return undefined;
    const { user, results, tail } = sinceLastUser(body);
    if (calledTool(tail, "report")) return { text: "Done." };
    if (!user.includes(PAIR_ROUND.readers[reader]?.goal ?? "")) return undefined;
    if (results.length < PAIR_ROUND.plansEach)
      return { calls: [{ name: "file_followup", args: pairPlan(reader, results.length + 1) }] };
    return {
      calls: [
        {
          name: "report",
          args: { text: results.join("\n---\n"), summary: "Proposed five plans." },
        },
      ],
    };
  };
