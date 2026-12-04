import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  fillBrief,
  offerRow,
  type ReaderOfferDefinition,
  readReaderOffers,
} from "../../src/core/runbooks/readerOffers";
import type { ReaderOfferRow } from "../../src/shared/readerOffers";
import { runbookManifestSchema } from "../../src/shared/runbooks";

/** The built-in Outside work items runbook, whose offers a reader's rows are made from. */
const RUNBOOK = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../resources/runbooks/outside-work-items",
);

/** The built-in runbook's declared reader offers, read as the app reads them. */
export const BUILTIN_OFFERS: readonly ReaderOfferDefinition[] = readReaderOffers(
  RUNBOOK,
  runbookManifestSchema.parse(JSON.parse(readFileSync(join(RUNBOOK, "runbook.json"), "utf8"))),
);

export function builtinOffer(id: string): ReaderOfferDefinition {
  const found = BUILTIN_OFFERS.find((offer) => offer.declaration.id === id);
  if (!found) throw new Error(`The Outside work items runbook declares no offer ${id}.`);
  return found;
}

/** What a row of the built-in offer `id` keeps of it, for the row's goal and why. */
export function builtinOfferRow(id: string, row: { goal: string; why: string }): ReaderOfferRow {
  return offerRow(builtinOffer(id), row);
}

/**
 * The first sentence of where a clicked row's brief says it came from, as the
 * built-in reproduce offer's brief words it: what a scripted crewmate keys on.
 */
export const CLICKED_ROW_PROVENANCE = (() => {
  const line = fillBrief(builtinOffer("reproduce").brief, "", "", false)
    .split("\n")
    .find((one) => one.startsWith("Where this comes from:"));
  if (!line) throw new Error("The reproduce offer's brief says nothing of where it came from.");
  return line.slice(0, line.indexOf(".") + 1);
})();
