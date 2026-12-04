import type { DecisionCheck, DecisionQuestion, DecisionState } from "@shared/decisions";
import type { DecisionRun } from "./decisionModel";

/**
 * The one test question a provider's decision model is asked when a person
 * picks it (docs/decision-models.md, "The test question"). Its words are
 * fixed and carry nothing of the person's; it proves only that the model
 * answers a choice, never how well, so its answer is not scored.
 */
// i18n-exempt: served to the model, which reads English
export const DECISION_CHECK_STATE: DecisionState = {
  facts: { word: "red" },
};

// i18n-exempt: served to the model, which reads English
export const DECISION_CHECK_QUESTIONS: Record<string, DecisionQuestion> = {
  check: {
    type: "choice",
    instructions: "Is the word a color or an animal?",
    criteria: {
      color: "The word names a color.",
      animal: "The word names an animal.",
      unclear: "It cannot be told.",
    },
    abstain: "unclear",
    version: "dc1",
  },
};

/** The purpose the check's burn lands under in `usage_events`. */
export const DECISION_CHECK_PURPOSE = "decision-check";

/**
 * Reasons that say the model itself cannot answer a choice: a 200 whose
 * answer is not a choice among the options (`schema`), or a 4xx about the
 * request (`refused`). Every other failure is about reaching the model.
 */
const REFUSED_REASONS = new Set(["schema", "refused"]);

/**
 * What a check run came to. Answered needs every question answered or
 * abstained: `ProviderDecisionModel` returns either only for a choice among
 * the options with a finite confidence in [0, 1].
 */
export function decisionCheckOutcome(model: string, run: DecisionRun): DecisionCheck {
  const answers = Object.keys(DECISION_CHECK_QUESTIONS).map((id) => run.answers[id]);
  if (answers.every((answer) => answer && answer.outcome !== "failed"))
    return { model, outcome: "answered" };
  const reason = answers.find((answer) => answer?.outcome === "failed")?.reason ?? "provider";
  return REFUSED_REASONS.has(reason)
    ? { model, outcome: "refused", reason }
    : { model, outcome: "unreachable", reason };
}
