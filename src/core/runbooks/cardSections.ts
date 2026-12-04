import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import {
  type CardSectionDeclaration,
  type SavedCardSection,
  savedCardSectionSchema,
} from "@shared/cardSections";
import { inLanguage } from "@shared/i18n/current";
import { formatNumber, pluralCategory } from "@shared/i18n/format";
import { languageFormatTag } from "@shared/i18n/languages";
import type { RunbookManifest } from "@shared/runbooks";
import {
  checkPartials,
  fillSectionTemplate,
  parseSectionTemplate,
  type SectionTemplate,
} from "@shared/sectionFill";
import { type ZodType, z } from "zod";
import { presentationHtmlText, presentationMarkdownText } from "../forge/presentationText";
import { runbookPath } from "./runbookFiles";

/**
 * The languages a runbook's foot words may come in: the app's catalog
 * languages, never a pseudo-language (docs/i18n.md, "The shipped languages").
 */
const WORD_LANGUAGES = ["en", "ar", "de", "es", "fr", "ja", "ko", "pt-BR", "zh-Hans", "zh-Hant"];
const PLURAL_FORMS = ["zero", "one", "two", "few", "many", "other"] as const;

export type Message =
  | string
  | ({ plural: "count" } & Partial<Record<(typeof PLURAL_FORMS)[number], string>>);

const messageSchema = z.union([
  z.string().min(1).max(200),
  z
    .strictObject({
      plural: z.literal("count"),
      ...Object.fromEntries(
        PLURAL_FORMS.map((form) => [form, z.string().min(1).max(200).optional()]),
      ),
    })
    // i18n-exempt: a runbook author's file problem, in the runbook's error like the others here
    .refine((message) => typeof (message as { other?: unknown }).other === "string", {
      message: 'A plural message gives its "other" form.',
    }),
]);
const messagesSchema = z.record(z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/), messageSchema);

/** One declared section, read and checked: what the home fills a story's data with. */
export type CardSectionDefinition = {
  declaration: CardSectionDeclaration;
  /** The schema file as the manifest names it, which a refusal names. */
  schemaFile: string;
  schema: ZodType;
  card: SectionTemplate;
  pullRequest: SectionTemplate;
  partials: ReadonlyMap<string, SectionTemplate>;
  rest?: SectionTemplate;
  /** The runbook's foot words, by language. */
  messages: Readonly<Record<string, Readonly<Record<string, Message>>>>;
};

/**
 * Where a set of section files is read from: a runbook's folder on disk, or
 * the app's default sections, which every bundle carries as a generated copy
 * of `resources/card-sections` (`src/core/forge/appCardSections.generated.json`).
 */
export type SectionFiles = {
  /** A file's text by its path inside the folder. */
  text(file: string, what: string): string;
  /** The `messages` folder's file names, or undefined when there is none. */
  messageNames(): string[] | undefined;
};

export function folderFiles(root: string): SectionFiles {
  return {
    text(file, what) {
      const path = runbookPath(root, file);
      if (!existsSync(path) || !lstatSync(path).isFile() || lstatSync(path).isSymbolicLink())
        throw new Error(`${what} ${file} is not a file in the runbook's folder.`);
      return readFileSync(path, "utf8");
    },
    messageNames() {
      const dir = join(root, "messages");
      if (!existsSync(dir)) return undefined;
      if (!lstatSync(dir).isDirectory()) throw new Error("A runbook's messages must be a folder.");
      return readdirSync(dir).sort();
    },
  };
}

function keptFiles(files: Readonly<Record<string, string>>): SectionFiles {
  return {
    text(file, what) {
      const text = files[file];
      if (text === undefined) throw new Error(`${what} ${file} is not one of the app's files.`);
      return text;
    },
    messageNames() {
      const names = Object.keys(files)
        .filter((file) => file.startsWith("messages/"))
        .map((file) => file.slice("messages/".length))
        .sort();
      return names.length ? names : undefined;
    },
  };
}

function template(files: SectionFiles, file: string, what: string): SectionTemplate {
  try {
    // An editor's final newline is not part of the template: a partial draws inside a line.
    return parseSectionTemplate(files.text(file, what).replace(/\r?\n$/, ""));
  } catch (error) {
    throw new Error(`${what} ${file}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * A runbook's words, one file per language in its `messages` folder. Which
 * placeholders a message may fill is up to what uses it (`checkFills`).
 */
export function readMessages(files: SectionFiles): Record<string, Record<string, Message>> {
  const names = files.messageNames();
  if (!names) return {};
  const messages: Record<string, Record<string, Message>> = {};
  for (const name of names) {
    const tag = basename(name, ".json");
    if (extname(name) !== ".json" || !WORD_LANGUAGES.includes(tag))
      throw new Error(
        `messages/${name} names no language; name each file for one of ${WORD_LANGUAGES.join(", ")}, such as en.json.`,
      );
    let parsed: unknown;
    try {
      // i18n-exempt: names the file in a runbook author's file problem
      parsed = JSON.parse(files.text(`messages/${name}`, "A runbook's words"));
    } catch {
      throw new Error(`messages/${name} is not JSON.`);
    }
    const read = messagesSchema.safeParse(parsed);
    if (!read.success)
      throw new Error(
        `messages/${name}: each message is words, or {"plural": "count"} with one string per plural form.`,
      );
    messages[tag] = read.data as Record<string, Message>;
  }
  return messages;
}

/**
 * Refuse a message under `key`, in any language, that fills a placeholder
 * other than `allowed`, or is a plural form where plain words are needed.
 */
export function checkFills(
  messages: Readonly<Record<string, Readonly<Record<string, Message>>>>,
  key: string,
  allowed: readonly string[],
): void {
  for (const [tag, words] of Object.entries(messages)) {
    const message = words[key];
    if (message === undefined) continue;
    if (!allowed.includes("count") && typeof message !== "string")
      throw new Error(`messages/${tag}.json: ${key} must be plain words.`);
    const forms = typeof message === "string" ? [message] : Object.values(message);
    for (const form of forms)
      for (const [, name] of form.matchAll(/\{([^}]*)\}/g))
        if (!allowed.includes(name ?? ""))
          throw new Error(
            allowed.length
              ? `messages/${tag}.json: ${key} may fill only ${allowed.map((one) => `{${one}}`).join(" and ")}.`
              : `messages/${tag}.json: ${key} may fill nothing.`,
          );
  }
}

/**
 * Each section a runbook declares (`cardSections`), read and checked: its
 * schema readable as JSON Schema, its templates' tags known and its partials
 * present and free of loops, its foot words in English. A problem names the
 * section and the file, and makes the runbook invalid.
 */
export function readCardSections(
  root: string,
  manifest: Pick<RunbookManifest, "cardSections">,
): CardSectionDefinition[] {
  return readSections(folderFiles(root), manifest);
}

/** The same read over files held in memory, by their paths inside the folder: the app's default sections. */
export function readKeptCardSections(
  files: Readonly<Record<string, string>>,
  manifest: Pick<RunbookManifest, "cardSections">,
): CardSectionDefinition[] {
  return readSections(keptFiles(files), manifest);
}

function readSections(
  files: SectionFiles,
  manifest: Pick<RunbookManifest, "cardSections">,
): CardSectionDefinition[] {
  const declarations = manifest.cardSections ?? [];
  if (new Set(declarations.map((section) => section.id)).size !== declarations.length)
    throw new Error("Each card section a runbook declares needs its own id.");
  const messages = declarations.some((section) => section.foot) ? readMessages(files) : {};
  return declarations.map((declaration) => {
    // i18n-exempt: names the section in a runbook author's file problem
    const where = `The card section ${declaration.id}`;
    let schema: ZodType;
    try {
      // i18n-exempt: names the file in a runbook author's file problem
      const raw: unknown = JSON.parse(files.text(declaration.schema, `${where}'s schema`));
      schema = z.fromJSONSchema(raw as Parameters<typeof z.fromJSONSchema>[0]);
    } catch (error) {
      throw new Error(
        `${where}'s schema ${declaration.schema} is not a JSON Schema the app reads: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    // i18n-exempt: names the file in a runbook author's file problem
    const card = template(files, declaration.card, `${where}'s card template`);
    // i18n-exempt: names the file in a runbook author's file problem
    const pullRequest = template(
      files,
      declaration.pullRequest,
      `${where}'s pull request template`,
    );
    const rest = declaration.foot?.rest
      ? // i18n-exempt: names the file in a runbook author's file problem
        template(files, declaration.foot.rest, `${where}'s foot rest template`)
      : undefined;
    const partials = new Map(
      Object.entries(declaration.partials ?? {}).map(([name, file]) => [
        name,
        // i18n-exempt: names the file in a runbook author's file problem
        template(files, file, `${where}'s partial`),
      ]),
    );
    try {
      checkPartials([card, pullRequest, ...(rest ? [rest] : [])], partials);
    } catch (error) {
      throw new Error(`${where}: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (declaration.foot) {
      const english = messages.en ?? {};
      for (const name of [declaration.foot.label, declaration.foot.value]) {
        if (english[name] === undefined)
          throw new Error(`${where}'s foot names ${name}, which messages/en.json does not give.`);
        checkFills(messages, name, ["count"]);
      }
    }
    return {
      declaration,
      schemaFile: declaration.schema,
      schema,
      card,
      pullRequest,
      partials,
      ...(rest ? { rest } : {}),
      messages,
    };
  });
}

function pathOf(path: readonly PropertyKey[]): string {
  // i18n-exempt: part of a refusal served to the crewmate
  return path.length ? path.map(String).join(".") : "the data";
}

type Issue = { path: readonly PropertyKey[]; message: string; errors?: Issue[][] };

/**
 * The deepest reason zod gives: for a value that matches none of a schema's
 * alternatives, zod says only "Invalid input", so the alternative with the
 * fewest problems speaks instead.
 */
function deepest(issue: Issue, prefix: readonly PropertyKey[] = []): Issue {
  const at = [...prefix, ...issue.path];
  const options = issue.errors?.filter((option) => option.length > 0) ?? [];
  if (!options.length) return { ...issue, path: at };
  const closest = options.reduce((best, option) => (option.length < best.length ? option : best));
  return deepest(closest[0] as Issue, at);
}

/** A section's data checked against its schema: undefined when it matches, else what is wrong and where. */
export function sectionDataRefusal(
  definition: CardSectionDefinition,
  data: unknown,
): string | undefined {
  const read = definition.schema.safeParse(data);
  if (read.success) return undefined;
  const issue = deepest(read.error.issues[0] as Issue);
  // i18n-exempt: served to the crewmate as a tool answer
  return `the ${definition.declaration.title} section's data does not match ${definition.schemaFile}: at ${pathOf(issue.path)}, ${issue.message.replace(/^Invalid input: /, "")}.`;
}

function lookupList(data: unknown, path: string): unknown[] | undefined {
  let value: unknown = data;
  for (const key of path.split(".")) {
    if (value === null || typeof value !== "object" || !Object.hasOwn(value, key)) return undefined;
    value = (value as Record<string, unknown>)[key];
  }
  return Array.isArray(value) ? value : undefined;
}

function worded(message: Message, tag: string, count: number): string {
  const form =
    typeof message === "string"
      ? message
      : (message[pluralCategory(count, languageFormatTag(tag))] ?? message.other ?? "");
  return form.replace(/\{count\}/g, () => inLanguage(tag, () => formatNumber(count)));
}

/**
 * A section's state on the merge card's foot, counting the list its
 * declaration names in the data; undefined when it declares none or the
 * data holds no such list.
 */
function sectionFoot(
  definition: CardSectionDefinition,
  data: unknown,
  context: Record<string, unknown>,
): SavedCardSection["foot"] {
  const { declaration, partials } = definition;
  const list = declaration.foot ? lookupList(data, declaration.foot.count) : undefined;
  if (!declaration.foot || !list) return undefined;
  const count = list.length;
  const english = definition.messages.en ?? {};
  const words = (name: string) =>
    Object.fromEntries(
      Object.entries(definition.messages).flatMap(([tag, messages]) => {
        const message = messages[name] ?? english[name];
        return message === undefined ? [] : [[tag, worded(message, tag, count)]];
      }),
    );
  const rest = definition.rest
    ? fillSectionTemplate(definition.rest, context, (text) => text, partials).trim()
    : "";
  return {
    label: words(declaration.foot.label),
    value: words(declaration.foot.value),
    ...(rest ? { rest: rest.slice(0, 2000) } : {}),
  };
}

/**
 * A declared section filled with its data, as the saved story keeps it.
 * The caller has checked the data (`sectionDataRefusal`); the card HTML
 * still gets a free-form part's checks where it is saved.
 */
export function fillCardSection(
  definition: CardSectionDefinition,
  data: unknown,
): SavedCardSection {
  const { declaration, partials } = definition;
  const context = { ...(isRecord(data) ? data : { value: data }), title: declaration.title };
  const card = fillSectionTemplate(definition.card, context, presentationHtmlText, partials).trim();
  const markdown = fillSectionTemplate(
    definition.pullRequest,
    context,
    presentationMarkdownText,
    partials,
  ).trim();
  const foot = sectionFoot(definition, data, context);
  return savedCardSectionSchema.parse({
    id: declaration.id,
    title: declaration.title,
    place: declaration.place,
    ...(declaration.order === undefined ? {} : { order: declaration.order }),
    data,
    card,
    markdown,
    ...(foot ? { foot } : {}),
  });
}

/**
 * A section drawn from a host record (`from`), filled each time the host
 * draws the card or the pull request: each output from its own data, since
 * the record shows the card more than it publishes, and its foot from the
 * card's. Each output is trimmed as a story's section is, so a template may
 * end each list item with a line break; nothing is bounded: the card's size
 * check measures the whole card.
 */
export function fillRecordSection(
  definition: CardSectionDefinition,
  data: { card: Record<string, unknown>; markdown: Record<string, unknown> },
): { card: string; markdown: string; foot?: SavedCardSection["foot"] } {
  const { declaration, partials } = definition;
  const card = { ...data.card, title: declaration.title };
  const foot = sectionFoot(definition, data.card, card);
  return {
    card: fillSectionTemplate(definition.card, card, presentationHtmlText, partials).trim(),
    markdown: fillSectionTemplate(
      definition.pullRequest,
      { ...data.markdown, title: declaration.title },
      presentationMarkdownText,
      partials,
    ).trim(),
    ...(foot ? { foot } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
