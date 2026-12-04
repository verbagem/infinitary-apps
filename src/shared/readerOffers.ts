import { z } from "zod";
import type { WorkKind } from "./routingPolicy";

/**
 * What a choice on a reader's offer row may do (docs/runbooks.md, "Reader
 * offers"): the host's closed set. A runbook words and combines them, and
 * never adds one; a pick by itself sends or holds back no write.
 */
export const READER_OFFER_EFFECTS = ["file-and-start", "file-for-later", "file-nothing"] as const;
export type ReaderOfferEffect = (typeof READER_OFFER_EFFECTS)[number];

/** Whether a choice's effect files the offer's task. */
export function effectFiles(effect: ReaderOfferEffect): boolean {
  return effect !== "file-nothing";
}

const offerId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const messageKey = z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/);

/**
 * One choice a runbook's offer row gives the captain: its words are message
 * keys in the runbook's own `messages` files. The effect is read as words so
 * the offer reader can name an unknown one (`readReaderOffers`).
 */
export const readerOfferChoiceSchema = z.strictObject({
  id: offerId,
  label: messageKey,
  help: messageKey,
  effect: z.string(),
  /** The captain's From now on may keep this choice as an automation's standing answer. */
  stands: z.literal(true).optional(),
  /** The choice a row comes picked with; exactly one per offer. */
  picked: z.literal(true).optional(),
});

/**
 * A kind of task an unsafe data reader may propose from an open issue,
 * declared in a runbook's `runbook.json` (docs/runbooks.md, "Reader offers").
 * The task it files is always a read-only answer of `kind`.
 */
export const readerOfferDeclarationSchema = z.strictObject({
  id: offerId,
  /** How the row names how its task starts, such as Reproduce first. */
  label: messageKey,
  /** The row's choices' legend, such as When to start it. */
  legend: messageKey,
  /** The From now on tick's words, filling `{rule}`; absent, no choice can stand. */
  always: messageKey.optional(),
  kind: z.string(),
  internalStep: z.literal(true).optional(),
  /** A JSON Schema file the task's typed result answers. */
  result: z.string().optional(),
  /** The filed task's brief, a template of the runbook's that fills `goal` and `why`. */
  brief: z.string(),
  choices: z.array(readerOfferChoiceSchema).min(2).max(5),
});
export type ReaderOfferDeclaration = z.infer<typeof readerOfferDeclarationSchema>;

export type ReaderOfferChoice = {
  id: string;
  effect: ReaderOfferEffect;
  stands?: true;
  picked?: true;
};

/** A row's words in one language. */
export type ReaderOfferWords = {
  label: string;
  legend: string;
  /** Holds `{rule}`, which the card fills with the automation's name. */
  always?: string;
  choices: Record<string, { label: string; help: string }>;
};

/**
 * What a reader's offer row keeps of its offer when it is kept for the
 * captain: the choices and words the card draws and the click acts on, and
 * the brief and shape it files. A runbook changed or turned off while the
 * row waits never changes what the captain's click does.
 */
export type ReaderOfferRow = {
  /** The offer's id, which standing answers and the reader's steers name. */
  id: string;
  kind: WorkKind;
  internalStep?: true;
  result?: Record<string, unknown>;
  /** The filed task's brief, filled with the row's goal and why. */
  brief: string;
  choices: ReaderOfferChoice[];
  /** By language tag; English is always there. */
  words: Record<string, ReaderOfferWords>;
};

/** The choice a row comes picked with. */
export function pickedChoice(row: Pick<ReaderOfferRow, "choices">): ReaderOfferChoice | undefined {
  return row.choices.find((choice) => choice.picked) ?? row.choices[0];
}

/** A row's words in `language`, each missing one in English. */
export function offerWords(row: Pick<ReaderOfferRow, "words">, language: string): ReaderOfferWords {
  const english = row.words.en as ReaderOfferWords;
  const own = row.words[language];
  if (!own) return english;
  return {
    label: own.label || english.label,
    legend: own.legend || english.legend,
    ...(english.always ? { always: own.always || english.always } : {}),
    choices: Object.fromEntries(
      Object.entries(english.choices).map(([id, words]) => [
        id,
        {
          label: own.choices[id]?.label || words.label,
          help: own.choices[id]?.help || words.help,
        },
      ]),
    ),
  };
}
