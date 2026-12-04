import type { Card } from "@shared/cards";
import * as m from "@shared/i18n/messages.generated";
import {
  ALLOW_VALUE,
  ASK_ROW_WORDS,
  allowFieldOf,
  INTEGRATION_ASK_WORDS,
  type IntegrationApprovalChoice,
  integrationApprovalLabel,
  integrationApprovalsButtonLines,
  integrationApprovalsTitle,
  integrationApprovalTitle,
  placeWords,
} from "@shared/integrations";
import type { IntegrationAsk, IntegrationScope } from "@shared/writeAsk";
import { WHOLE_ACTION } from "../integrations/scopes";
import { escapeCardText } from "./cardText";
import { HOST_CARD_PRIORITY } from "./hostCards";
import { integrationConfirmCard } from "./integrationConfirmCard";
import { writeAskStrip } from "./requestStrips";

/** The label every host approval card for a held call carries. */
export const APPROVAL_CARD_META = "Integration approval";

/**
 * INF-950: only typed held-call facts, with the agent's reason explicitly
 * attributed. A crewmate's card sits on its task; the first mate's has no
 * task, so the row the host files for it holds the call (INF-1108).
 */
export function integrationApprovalCard(
  asked: IntegrationAsk | readonly IntegrationAsk[],
  task?: { id: string; title: string },
  options: ApprovalCardOptions = {},
): Card {
  const listed: readonly IntegrationAsk[] = Array.isArray(asked)
    ? asked
    : [asked as IntegrationAsk];
  const ask = listed[0];
  if (!ask) throw new Error("An approval card lists at least one ask.");
  // A place's question stands alone on its own card, which no other ask joins.
  if (ask.confirm) return integrationConfirmCard({ ...ask, confirm: ask.confirm }, task, options);
  if (task && listed.length > 1) return integrationApprovalsCard(listed, task, options);
  const text = escapeCardText;
  const preferred = ask.effect === "reads" ? "always" : "once";
  const effect =
    ask.effect === "reads"
      ? "It reads and changes nothing."
      : ask.effect === "sends"
        ? "It sends something to other people."
        : "It changes something outside your project.";
  const panel = !task && ask.by === "panel" ? ask.panel : undefined;
  const asker = task
    ? `The crewmate on “${text(task.title)}”`
    : panel
      ? `Your panel “${text(panel.title)}”`
      : "Your first mate";
  // Only a crewmate's ask that names its scope offers the rest of its task
  // (INF-2993). The footer draws the default last, so listing it after
  // Always allow draws it between Only this time and Always allow.
  const scope = task && ask.by === undefined ? ask.scope : undefined;
  // Always allow keeps what `ask.always` says: a place, nothing, or the whole action.
  const choices = (["deny", "once", "always", "task"] as const).filter(
    (choice) => (choice !== "always" || ask.always !== "none") && (choice !== "task" || scope),
  );
  const words = task
    ? "the crewmate's words"
    : panel
      ? "the panel's manifest"
      : "your first mate's words";
  const forge = scope?.forge;
  return {
    id: options.id ?? `integration-ask-${ask.id}`,
    ...(task ? { taskId: task.id } : {}),
    author: "host",
    priority: HOST_CARD_PRIORITY,
    title: forge
      ? forge.removes
        ? INTEGRATION_ASK_WORDS.removalTitle(ask.place)
        : INTEGRATION_ASK_WORDS.changeTitle(ask.place)
      : integrationApprovalTitle(ask.label ?? ask.action, ask.place),
    // Whoever asked answers a reply under the card, and a crewmate's heads
    // with its task; a panel cannot answer one, so the first mate does.
    meta: task ? task.title : APPROVAL_CARD_META,
    answeredBy: task ? "crewmate" : "firstmate",
    body:
      (scope
        ? scopedAskBody(ask, scope)
        : [
            `<p>${asker} wants to use this action. ${effect}</p>`,
            `<p>${text(ask.description ?? "")}</p>`,
            `<h3>Why, in ${words}</h3><blockquote>${text(ask.reason ?? "")}</blockquote>`,
            alwaysParagraph(ask),
            writeAskStrip(ask),
          ].join("")) + moreWaitingFold(options.more),
    actions: choices.map((choice) => ({
      id: choice,
      label: choiceLabel(choice, ask.always),
      variant: choice === preferred ? "primary" : "secondary",
      default: choice === preferred,
      effect: { kind: "request_write", ask: ask.id, integration: choice },
    })),
    status: "ready",
    createdAt: ask.at,
  };
}

/** A button's label; Always allow reads Always allow here where it keeps a place (INF-7339 piece 2). */
function choiceLabel(choice: IntegrationApprovalChoice, always: IntegrationAsk["always"]): string {
  return choice === "always" && always === "place"
    ? INTEGRATION_ASK_WORDS.alwaysHere
    : integrationApprovalLabel(choice);
}

/**
 * The first mate's or a panel's card: how far Always allow reaches. A place
 * names itself; a call that takes no lasting yes says nothing, since the
 * card offers no Always allow.
 */
function alwaysParagraph(ask: IntegrationAsk): string {
  const text = escapeCardText;
  if (ask.always === "none") return "";
  if (ask.always === "place" && ask.scope)
    return `<dl class="inf-asks-buttons" data-inf-ask-reach><dt>${text(INTEGRATION_ASK_WORDS.alwaysHere)}</dt><dd>${text(INTEGRATION_ASK_WORDS.alwaysPlaceLine(placeWords(ask.scope)))}</dd></dl>`;
  return `<p>Always allow lasts until you change it in Settings, replace the connection, or the action changes.</p>`;
}

/**
 * The fold under a card's rows counting the asks on the cards waiting their
 * turn behind it, which come up once the captain answers it
 * (`IntegrationAsks.showWaiting`); empty when none waits.
 */
export function moreWaitingFold(more: number | undefined): string {
  if (!more) return "";
  return `<details class="inf-asks-more" data-inf-asks-more="${more}"><summary>${escapeCardText(m.cardAsksMoreWaiting({ count: more }))}</summary><p>${escapeCardText(m.cardAsksMoreHow())}</p></details>`;
}

/**
 * A crewmate's ask that offers its task's yes (INF-7339 piece 1, the
 * captain's pick "Answer in the footer"): rows naming the project, the
 * request in plain words and the crewmate's reason, with the exact call
 * folded; then one line beside each yes saying how far it reaches, in the
 * order of a change card's keys (⌘1 to ⌘3), and one quiet line naming what the
 * task's yes leaves asking. No method or path text shows until the fold
 * opens, except the path inside the plain words.
 */
function scopedAskBody(ask: IntegrationAsk, scope: IntegrationScope): string {
  const text = escapeCardText;
  const words = INTEGRATION_ASK_WORDS;
  const forge = scope.forge;
  const request = !forge
    ? text(ask.label ?? ask.action)
    : forge.size === "project"
      ? text(forge.removes ? words.removeProject : words.changeProject)
      : withMono(forge.removes ? words.remove : words.addOrChange, forge.path);
  const reach = !forge
    ? // New files in My Drive share the whole action's empty key, not its words.
      scope.key === WHOLE_ACTION.key && scope.words === WHOLE_ACTION.words
      ? text(words.taskWhole)
      : text(words.taskFor(scope.words))
    : text(
        forge.size === "changes"
          ? words.taskChanges
          : forge.size === "removals"
            ? words.taskRemovals
            : forge.size === "project"
              ? words.taskProject
              : words.taskExact,
      );
  const still = stillAsks([scope]);
  return [
    '<dl class="inf-grants" data-inf-ask-facts>',
    forge?.project
      ? `<dt>${text(words.project)}</dt><dd><span class="inf-mono">${text(forge.project)}</span></dd>`
      : "",
    `<dt>${text(words.request)}</dt><dd>${request}`,
    `<details class="inf-grants-more" data-inf-ask-whole><summary>${text(words.whole)}</summary>`,
    ask.description ? `<p>${text(ask.description)}</p>` : "",
    writeAskStrip(ask),
    "</details></dd>",
    ask.reason ? `<dt>${text(words.reason)}</dt><dd>${text(ask.reason)}</dd>` : "",
    "</dl>",
    '<dl class="inf-asks-buttons" data-inf-ask-reach>',
    `<dt>${text(integrationApprovalLabel("once"))}</dt><dd>${text(words.onceLine)}</dd>`,
    `<dt>${text(integrationApprovalLabel("task"))}</dt><dd>${reach}</dd>`,
    ask.always === "none"
      ? ""
      : ask.always === "place"
        ? `<dt>${text(words.alwaysHere)}</dt><dd>${text(words.alwaysHereLine)}</dd>`
        : `<dt>${text(integrationApprovalLabel("always"))}</dt><dd>${text(words.alwaysLine)}</dd>`,
    "</dl>",
    `<p class="inf-grants-note" data-inf-ask-still>${text(still)}</p>`,
  ].join("");
}

/**
 * What the task's yes on these scopes leaves asking: removals when every one
 * is an add or change in a project, adds and changes when every one is a
 * removal there, and anything else otherwise. A forge's card also says a
 * decision model may run an add or change elsewhere that belongs to the job
 * while Screen approval requests is on (`screenedWords`).
 */
function stillAsks(scopes: readonly (IntegrationScope | undefined)[]): string {
  const words = INTEGRATION_ASK_WORDS;
  const sizes = new Set(scopes.map((scope) => scope?.forge?.size));
  const still =
    sizes.size === 1 && sizes.has("changes")
      ? words.stillRemovals
      : sizes.size === 1 && sizes.has("removals")
        ? words.stillChanges
        : words.stillElse;
  return screenedWords(still, scopes);
}

/**
 * A promise that what the yes leaves still asks, qualified on a forge's asks,
 * the only ones a decision model screens (docs/integrations.md, "Inside a job
 * you allowed"). The qualification names the switch it depends on, so a card
 * that waits while the captain turns Screen approval requests on or off stays
 * true either way.
 */
export function screenedWords(
  still: string,
  scopes: readonly (IntegrationScope | undefined)[],
): string {
  return scopes.some((scope) => scope?.forge)
    ? `${still} ${INTEGRATION_ASK_WORDS.stillScreened}`
    : still;
}

/** What an approval card is drawn with: its id, the asks that joined, and how many wait behind it. */
export type ApprovalCardOptions = {
  id?: string;
  joined?: ReadonlySet<string>;
  /** How many asks wait on cards behind this one (`moreWaitingFold`). */
  more?: number;
};

/**
 * A catalog sentence with one fill, escaped as a whole: the catalog's own
 * functions put a fill in raw, so a marker stands in for it until the
 * sentence is escaped. Split and join, not a replacement string, so a `$`
 * in the value stays as written.
 */
const FILL = "\u0000fill\u0000";
export function withMono(sentence: (fill: string) => string, value: string): string {
  return escapeCardText(sentence(FILL))
    .split(FILL)
    .join(`<span class="inf-mono">${escapeCardText(value)}</span>`);
}

/**
 * One card for a crewmate's asks to one connection (INF-2993 piece 2): each
 * ask that arrived while the card waited joined it as a row. A row leads
 * with its action and the exact input it runs, then the crewmate's reason;
 * its Allow box comes ticked, an unticked row is struck through, and the tally
 * under the rows counts both as the captain ticks (`.inf-asks` in the frame
 * stylesheet). A legend says what each button does to the rows.
 */
function integrationApprovalsCard(
  listed: readonly IntegrationAsk[],
  task: { id: string; title: string },
  options: ApprovalCardOptions,
): Card {
  const text = escapeCardText;
  const first = listed[0] as IntegrationAsk;
  const reads = listed.every((ask) => ask.effect === "reads");
  const preferred = reads ? "always" : "once";
  const effect = reads
    ? "They read and change nothing."
    : listed.some((ask) => ask.effect === "sends")
      ? "Some send something to other people."
      : "They change something outside your project.";
  // Every row must name its scope for the rest of the task to be offered.
  const scoped = listed.every((ask) => ask.by === undefined && ask.scope !== undefined);
  const covers = [
    ...new Map(
      listed.map((ask) => [
        `${ask.action}\n${ask.scope?.key ?? ""}`,
        `${ask.label ?? ask.action} for ${ask.scope?.words ?? ""}`,
      ]),
    ).values(),
  ];
  // Always allow is offered only when it keeps the same size for every row:
  // the whole action for each, or each row's own place (INF-7339 piece 2).
  const always = new Set(listed.map((ask) => ask.always));
  const lasting = always.size === 1 && !always.has("none");
  const here = lasting && always.has("place");
  const choices = (["deny", "once", "always", "task"] as const).filter(
    (choice) => (choice !== "always" || lasting) && (choice !== "task" || scoped),
  );
  const rows = listed.map((ask, index) =>
    [
      `<li class="inf-ask" data-inf-ask-row="${text(ask.id)}">`,
      '<div class="inf-ask-head">',
      `<span class="inf-ask-n">${index + 1}</span>`,
      `<span class="inf-ask-name">${text(ask.label ?? ask.action)}</span>`,
      options.joined?.has(ask.id)
        ? `<span class="inf-ask-joined">${ASK_ROW_WORDS.joined}</span>`
        : "",
      `<label class="inf-ask-out"><input type="checkbox" name="${text(allowFieldOf(ask.id))}" value="${ALLOW_VALUE}" checked> ${ASK_ROW_WORDS.allow}</label>`,
      "</div>",
      inputLines(ask.input),
      ask.reason ? `<p class="inf-ask-why">${text(ask.reason)}</p>` : "",
      "</li>",
    ].join(""),
  );
  const descriptions = [...new Set(listed.map((ask) => ask.description ?? ""))].filter(Boolean);
  const place = text(first.place);
  const legend = integrationApprovalsButtonLines(
    scoped ? text(covers.join("; ")) : undefined,
    here,
  ).filter(({ choice }) => (choices as readonly string[]).includes(choice));
  return {
    id: options.id ?? `integration-ask-${first.id}`,
    taskId: task.id,
    author: "host",
    priority: HOST_CARD_PRIORITY,
    title: integrationApprovalsTitle(listed.length, first.place),
    meta: task.title,
    answeredBy: "crewmate",
    body: [
      `<p>The crewmate on “${text(task.title)}” asks to run these on ${place}. ${effect} ${descriptions.map((description) => text(description)).join(" ")}</p>`,
      `<p>Each row is one call: the input it runs, then the crewmate's reason. Every row comes ticked; untick ${ASK_ROW_WORDS.allow} on any you do not want to run.</p>`,
      `<ol class="inf-asks">${rows.join("")}<li class="inf-asks-tally" data-of="${ASK_ROW_WORDS.of}" data-ticked="${ASK_ROW_WORDS.ticked}"></li></ol>`,
      moreWaitingFold(options.more),
      '<dl class="inf-asks-buttons">',
      ...legend.map(
        ({ choice, words }) =>
          `<dt>${escapeCardText(choiceLabel(choice, here ? "place" : undefined))}</dt><dd>${words}</dd>`,
      ),
      "</dl>",
      ...(scoped
        ? [
            `<p class="inf-grants-note" data-inf-ask-still>${text(
              stillAsks(listed.map((ask) => ask.scope)),
            )}</p>`,
          ]
        : []),
      `<p class="inf-muted">Calls run oldest first, each once, with your ${place} sign-in.</p>`,
    ].join(""),
    actions: choices.map((choice) => ({
      id: choice,
      label: choiceLabel(choice, here ? "place" : undefined),
      variant: choice === preferred ? "primary" : "secondary",
      default: choice === preferred,
      effect: { kind: "request_write", ask: first.id, integration: choice },
    })),
    status: "ready",
    createdAt: first.at,
  };
}

/**
 * An ask's checked input as the row shows it: a flat object one field per
 * line, its name muted and its value as given; anything else on one line,
 * as kept when it does not parse.
 */
export function inputLines(input: string): string {
  const text = escapeCardText;
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch {
    return `<pre class="inf-ask-input" data-inf-call-body>${text(input)}</pre>`;
  }
  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    const fields = Object.entries(parsed as Record<string, unknown>);
    if (fields.length > 0)
      return `<dl class="inf-ask-input" data-inf-call-body>${fields
        .map(
          ([name, value]) =>
            `<dt>${text(name)}</dt><dd>${text(typeof value === "string" ? value : JSON.stringify(value))}</dd>`,
        )
        .join("")}</dl>`;
  }
  return `<pre class="inf-ask-input" data-inf-call-body>${text(JSON.stringify(parsed))}</pre>`;
}
