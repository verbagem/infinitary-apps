import {
  effectFiles,
  READER_OFFER_EFFECTS,
  type ReaderOfferChoice,
  type ReaderOfferDeclaration,
  type ReaderOfferEffect,
  type ReaderOfferRow,
  type ReaderOfferWords,
} from "@shared/readerOffers";
import { isAnswerKind, type WorkKind } from "@shared/routingPolicy";
import type { RunbookManifest } from "@shared/runbooks";
import {
  fillSectionTemplate,
  parseSectionTemplate,
  type SectionTemplate,
} from "@shared/sectionFill";
import { z } from "zod";
import {
  checkFills,
  folderFiles,
  type Message,
  readMessages,
  type SectionFiles,
} from "./cardSections";

/** One declared offer, read and checked: what a reader's row is made from. */
export type ReaderOfferDefinition = {
  declaration: ReaderOfferDeclaration;
  kind: WorkKind;
  choices: ReaderOfferChoice[];
  brief: SectionTemplate;
  result?: Record<string, unknown>;
  /** By language tag; English always holds every word. */
  words: Record<string, ReaderOfferWords>;
};

/** The only values a brief template may draw: the row's own goal and why, and whether a standing answer filed it. */
const BRIEF_VALUES = new Set(["goal", "why"]);
const BRIEF_SECTIONS = new Set(["standing"]);

type TemplateNode = SectionTemplate["nodes"][number];

function briefTags(nodes: readonly TemplateNode[], seen: string[] = []): string[] {
  for (const node of nodes) {
    if (node.kind === "partial") seen.push(`{{>${node.name}}}`);
    else if (node.kind === "value" && !BRIEF_VALUES.has(node.name)) seen.push(`{{${node.name}}}`);
    else if (node.kind === "section") {
      if (!BRIEF_SECTIONS.has(node.name) || node.literal !== undefined)
        seen.push(
          `{{${node.inverted ? "^" : "#"}${node.name}${node.literal === undefined ? "" : `=${node.literal}`}}}`,
        );
      briefTags(node.body, seen);
    }
  }
  return seen;
}

/** Marks no row's words can hold, to see whether a brief draws the goal and why whatever it was filed on. */
const GOAL_MARK = "\u0000goal\u0000";
const WHY_MARK = "\u0000why\u0000";

/**
 * Each reader offer a runbook declares (`readerOffers`), read and checked: a
 * known task kind and effects, exactly one choice picked first, standing
 * only on a choice that files, every word in English with the placeholders
 * it may fill, a readable result schema, and a brief that draws the row's
 * goal and why whether a click or a standing answer files it. A problem
 * names the offer and the file, and makes the runbook invalid.
 */
export function readReaderOffers(
  root: string,
  manifest: Pick<RunbookManifest, "readerOffers">,
): ReaderOfferDefinition[] {
  return readOffers(folderFiles(root), manifest);
}

export function readOffers(
  files: SectionFiles,
  manifest: Pick<RunbookManifest, "readerOffers">,
): ReaderOfferDefinition[] {
  const declarations = manifest.readerOffers ?? [];
  if (declarations.length === 0) return [];
  if (new Set(declarations.map((offer) => offer.id)).size !== declarations.length)
    throw new Error("Each reader offer a runbook declares needs its own id.");
  const messages = readMessages(files);
  const english = messages.en ?? {};
  return declarations.map((declaration) => {
    // i18n-exempt: names the offer in a runbook author's file problem
    const where = `The reader offer ${declaration.id}`;
    if (!isAnswerKind(declaration.kind as WorkKind))
      throw new Error(
        `${where} names kind ${declaration.kind}; a reader's task only answers: plan, research, retrieval or reproduce.`,
      );
    if (new Set(declaration.choices.map((choice) => choice.id)).size !== declaration.choices.length)
      throw new Error(`${where} needs its own id for each choice.`);
    const choices = declaration.choices.map((choice): ReaderOfferChoice => {
      if (!(READER_OFFER_EFFECTS as readonly string[]).includes(choice.effect))
        throw new Error(
          `${where}'s choice ${choice.id} names effect ${choice.effect}; a choice may only ${READER_OFFER_EFFECTS.join(", ")}.`,
        );
      const effect = choice.effect as ReaderOfferEffect;
      if (choice.stands && !effectFiles(effect))
        throw new Error(`${where}'s choice ${choice.id} files nothing, so it cannot stand.`);
      if (choice.stands && !declaration.always)
        throw new Error(
          `${where}'s choice ${choice.id} may stand, so the offer needs its always words.`,
        );
      return {
        id: choice.id,
        effect,
        ...(choice.stands ? { stands: true as const } : {}),
        ...(choice.picked ? { picked: true as const } : {}),
      };
    });
    if (choices.filter((choice) => choice.picked).length !== 1)
      throw new Error(`${where} needs exactly one choice picked first.`);
    const keys: [string, string[]][] = [
      [declaration.label, []],
      [declaration.legend, []],
      ...(declaration.always ? [[declaration.always, ["rule"]] as [string, string[]]] : []),
      ...declaration.choices.flatMap((choice): [string, string[]][] => [
        [choice.label, []],
        [choice.help, []],
      ]),
    ];
    for (const [key, allowed] of keys) {
      if (english[key] === undefined)
        throw new Error(`${where} names ${key}, which messages/en.json does not give.`);
      checkFills(messages, key, allowed);
    }
    const brief = readBrief(files, declaration.brief, where);
    const result = declaration.result ? readResult(files, declaration.result, where) : undefined;
    const words = Object.fromEntries(
      Object.entries(messages).map(([tag, own]) => [tag, wordsIn(declaration, own, english)]),
    );
    return {
      declaration,
      kind: declaration.kind as WorkKind,
      choices,
      brief,
      ...(result ? { result } : {}),
      words,
    };
  });
}

function wordsIn(
  declaration: ReaderOfferDeclaration,
  own: Readonly<Record<string, Message>>,
  english: Readonly<Record<string, Message>>,
): ReaderOfferWords {
  const word = (key: string) => {
    const message = own[key] ?? english[key];
    return typeof message === "string" ? message : "";
  };
  return {
    label: word(declaration.label),
    legend: word(declaration.legend),
    ...(declaration.always ? { always: word(declaration.always) } : {}),
    choices: Object.fromEntries(
      declaration.choices.map((choice) => [
        choice.id,
        { label: word(choice.label), help: word(choice.help) },
      ]),
    ),
  };
}

function readBrief(files: SectionFiles, file: string, where: string): SectionTemplate {
  let brief: SectionTemplate;
  try {
    // i18n-exempt: names the file in a runbook author's file problem
    brief = parseSectionTemplate(files.text(file, `${where}'s brief`).replace(/\r?\n$/, ""));
  } catch (error) {
    throw new Error(
      `${where}'s brief ${file}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const unknown = briefTags(brief.nodes);
  if (unknown.length)
    throw new Error(
      `${where}'s brief ${file} uses ${unknown[0]}; a brief draws only {{goal}} and {{why}}, and {{#standing}} or {{^standing}}.`,
    );
  for (const standing of [false, true]) {
    const filled = fillBrief(brief, GOAL_MARK, WHY_MARK, standing);
    if (!filled.includes(GOAL_MARK) || !filled.includes(WHY_MARK))
      throw new Error(
        `${where}'s brief ${file} must draw {{goal}} and {{why}} whether a click or a standing answer files it.`,
      );
  }
  return brief;
}

function readResult(files: SectionFiles, file: string, where: string): Record<string, unknown> {
  try {
    // i18n-exempt: names the file in a runbook author's file problem
    const raw: unknown = JSON.parse(files.text(file, `${where}'s result schema`));
    if (raw === null || typeof raw !== "object" || Array.isArray(raw))
      throw new Error("it is not a JSON object.");
    z.fromJSONSchema(raw as Parameters<typeof z.fromJSONSchema>[0]);
    return raw as Record<string, unknown>;
  } catch (error) {
    throw new Error(
      `${where}'s result schema ${file} is not a JSON Schema the app reads: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/** A brief with the row's goal and why drawn as the captain read them. */
export function fillBrief(
  brief: SectionTemplate,
  goal: string,
  why: string,
  standing: boolean,
): string {
  return fillSectionTemplate(
    brief,
    { goal, why, ...(standing ? { standing: true } : {}) },
    (text) => text,
    new Map(),
  ).trim();
}

/** What a row kept for the captain keeps of its offer (`ReaderOfferRow`). */
export function offerRow(
  definition: ReaderOfferDefinition,
  row: { goal: string; why: string },
): ReaderOfferRow {
  return {
    id: definition.declaration.id,
    kind: definition.kind,
    ...(definition.declaration.internalStep ? { internalStep: true as const } : {}),
    ...(definition.result ? { result: structuredClone(definition.result) } : {}),
    brief: fillBrief(definition.brief, row.goal, row.why, false),
    choices: definition.choices.map((choice) => ({ ...choice })),
    words: structuredClone(definition.words),
  };
}
