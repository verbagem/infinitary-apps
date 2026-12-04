import { type SentFile, type SentPictures, shownLineText } from "@shared/attachments";
import { withoutSkipped } from "@shared/cardAnswerLines";
import { CARD_DRAFTS } from "@shared/cardDrafts";
import { type CardNote, markNumbers, noteText, noteTexts } from "@shared/cardNotes";
import { CHOICE_ATTACHMENTS } from "@shared/choiceCarried";
import type { Spelling } from "@shared/codeNames";
import {
  type DecisionsView,
  decisionsViewBeforeChecks,
  decisionsViewBeforeProviders,
} from "@shared/decisions";
import {
  FSEVENTSD_AUTO_OFF_OP,
  FSEVENTSD_AUTO_RESTART_OP,
  FSEVENTSD_RESTART_OP,
} from "@shared/hostOps";
import { withoutPlanStepsPanel } from "@shared/planStepsInBody";
import { secretKeepFields } from "@shared/secrets";
import { PACKAGE_KEPT_COPY_CHANGE } from "@shared/workUpdate";
import { contractChange, listsChange } from "./contractChanges";
import { type JournalEntry, pushFrameIn } from "./journal";
import { type ActionReads, frameWithoutUnreadActions } from "./taskAllow";

/** The ambient music's switch and volume in the look (`ambient-music.md`). */
export const AMBIENT_MUSIC = contractChange("ambient-music");
export const AMBIENT_PAUSE = contractChange("ambient-pause");
export const AMBIENT_STYLE = contractChange("ambient-style");
export const AMBIENT_AWAY = contractChange("ambient-away");
export const CREW_GROUPING = contractChange("crew-grouping");
/** The list view of the main stage in the look (`card-view.md`). */
export const CARD_VIEW = contractChange("card-view");
/** A built-in color theme over Dark or Light in the look (`color-theme.md`). */
export const COLOR_THEME = contractChange("color-theme");
/** The person's own color themes in the look (`own-color-themes.md`). */
export const OWN_COLOR_THEMES = contractChange("own-color-themes");
export const AMBIENT_OWN_STYLES = contractChange("ambient-own-styles");
/** Own styles past the 12 an older view reads (`ambient-own-styles-uncapped.md`). */
export const AMBIENT_OWN_STYLES_UNCAPPED = contractChange("ambient-own-styles-uncapped");

/**
 * The panel read `settings.current` (`settings-current.md`). A view without
 * it decodes a panel's reads as a closed list, so `unreadLook` names the read
 * and `lookFor` leaves out each panel that declares it.
 */
export const SETTINGS_CURRENT = contractChange("settings-current");
const SETTINGS_READ = "settings.current";

/** Where devices find a home says when it cannot add a computer by its address (`device-adds-by-address.md`). */
export const DEVICE_ADDS_BY_ADDRESS = contractChange("device-adds-by-address");

/** A computer the home follows the update of reads updating (`computer-updating.md`). */
export const COMPUTER_UPDATING = contractChange("computer-updating");
/** A computer the home follows the restart of reads restarting (`computer-restarting.md`). */
export const COMPUTER_RESTARTING = contractChange("computer-restarting");
/** A device's own name beside the name the person chose for it (`device-saved-names.md`). */
export const DEVICE_SAVED_NAMES = contractChange("device-saved-names");
/** The answers and push of where devices find a home, which an older desktop reads strictly. */
const ADDRESS_CHANNELS = new Set(["inf:devices:addresses", "inf:devices:address:set"]);

/** A view that can edit a local MCP command reads the row’s capability flag. */
export const MCP_COMMAND_EDIT = contractChange("mcp-command-edit");
/**
 * A view that names a browser sign-in's attempt reads it in the integrations
 * view's `signingIn`, which an older view reads strictly.
 */
export const SIGN_IN_ATTEMPTS = contractChange("integration-sign-in-attempts");

/** A computer that runs work saves its own crew's work before its update (`work-update-saving.md`). */
export const WORK_UPDATE_SAVING = contractChange("work-update-saving");
/** A Linux computer on its system package says so, and the device list carries it (`system-package-hello.md`). */
export const SYSTEM_PACKAGE_HELLO = contractChange("system-package-hello");
/** A computer's package install order, and its line by hand, on the device list (`package-install-order.md`). */
export const PACKAGE_INSTALL_ORDER = contractChange("package-install-order");
/** A computer's update its save's limit let go, with Update now (`update-save-limit.md`). */
export const UPDATE_LET_GO_CHANGE = contractChange("update-save-limit");
/** A device's fields an older view's strict device list cannot read, by their names in its unread list. */
export const PACKAGE_KEPT_COPY = contractChange(PACKAGE_KEPT_COPY_CHANGE);

const DEVICE_FIELDS = [
  "keepsOwnCopy",
  "updateWork",
  "updating",
  "restarting",
  "systemPackage",
  "packageOrder",
  "packageLine",
  "packageLineUbuntu",
  "updateLetGo",
  "ownName",
];

/** A skipped question's answer marked as a skip (`card-answer-skipped.md`). */
export const CARD_ANSWER_SKIPPED = contractChange("card-answer-skipped");

/** Each open card's unsent draft, read and followed by every window (`card-drafts.md`). */
export const CARD_DRAFTS_CHANGE = contractChange(CARD_DRAFTS);

/** A note's place in a picture, and the page a note marks (`card-note-places.md`). */
export const CARD_NOTE_PLACES = contractChange("card-note-places");

/**
 * A line's notes for a reader that draws notes and reads no place: each note with a place is
 * folded into the line's words, numbered as the whole reply numbers its marks, and the rest stay notes.
 */
function withoutPlaces(text: unknown, notes: readonly CardNote[]): Record<string, unknown> {
  const marks = markNumbers(notes);
  const plain = notes.filter((note) => !note.place && !note.page);
  const folded = notes.flatMap((note, index) =>
    note.place || note.page ? [noteText(note, marks[index])] : [],
  );
  if (folded.length === 0) return { notes };
  return {
    ...(plain.length > 0 ? { notes: plain } : {}),
    text: [text, ...folded].filter(Boolean).join("\n"),
  };
}

/** A card button that carries the field's notes, files and pictures (`choice-attachments.md`). */
const CHOICE_ATTACHMENTS_CHANGE = contractChange(CHOICE_ATTACHMENTS);

/** The pictures a captain's line or choice sent, each read with `inf:pictures:sent` (`sent-pictures.md`). */
export const SENT_PICTURES = contractChange("sent-pictures");

/** A captain's line's text files and their words apart from them (`sent-files.md`). */
export const SENT_FILES = contractChange("sent-files");

/** A plan card's steps for the captain drawn in its body, beside when each part starts (`plan-steps-in-body.md`). */
export const PLAN_STEPS_IN_BODY = contractChange("plan-steps-in-body");

/** The replies that may hold a past card. */
const PAST_CARD_CHANNELS = new Set(["inf:cards:show", "inf:cards:past", "inf:cards:show-past"]);

/** A past card's task key for its PAST strip (`past-card-task-key.md`). */
export const PAST_CARD_TASK_KEY = contractChange("past-card-task-key");

/**
 * A past card for its reader, which reads it strictly: one whose hello does not list
 * `choice-attachments` gets it without what its closing choice carried, one that lists it but not
 * `sent-pictures` gets what was carried without the pictures' `sent`, one that does not list
 * `sent-files` gets it without its text files' `files`, and one that does not list
 * `past-card-task-key` gets it without its task key, which such a window reads for itself. One that
 * does not list `plan-steps-in-body` draws a plan's steps above the body itself, so it gets the body
 * without the host's panel of them.
 */
export function pastCardFor(
  channel: string,
  value: unknown,
  changes: readonly string[] | null | undefined,
): unknown {
  if (!PAST_CARD_CHANNELS.has(channel) || !value || typeof value !== "object") return value;
  const readsCarried = listsChange(changes, CHOICE_ATTACHMENTS_CHANGE);
  const unread = [
    ...(readsCarried ? [] : ["carried"]),
    ...(listsChange(changes, PAST_CARD_TASK_KEY) ? [] : ["taskKey"]),
  ];
  const asSent = value as Record<string, unknown>;
  const record =
    typeof asSent.body === "string" && !listsChange(changes, PLAN_STEPS_IN_BODY)
      ? { ...asSent, body: withoutPlanStepsPanel(asSent.body) }
      : asSent;
  const carried =
    readsCarried && record.carried && typeof record.carried === "object"
      ? (record.carried as Record<string, unknown>)
      : undefined;
  const carriedUnread = [
    ...(listsChange(changes, SENT_PICTURES) ? [] : ["sent"]),
    ...(listsChange(changes, SENT_FILES) ? [] : ["files"]),
  ].filter((field) => carried && field in carried);
  if (!carriedUnread.length && !unread.some((field) => field in record)) return record;
  const rest = Object.fromEntries(
    Object.entries(record).filter(([field]) => !unread.includes(field)),
  );
  if (!carried || !carriedUnread.length) return rest;
  return {
    ...rest,
    carried: Object.fromEntries(
      Object.entries(carried).filter(([field]) => !carriedUnread.includes(field)),
    ),
  };
}

/** A merge card's files from its saved story and their rows' origins (`merge-card-files.md`). */
export const MERGE_CARD_FILES = contractChange("merge-card-files");

/** A crewmate card's declared live reads and views (`card-live-reads.md`). */
export const CARD_LIVE_READS = contractChange("card-live-reads");

/** The app's own card answered by the crewmate that asked (`card-answered-by-crewmate.md`). */
export const CARD_ANSWERED_BY_CREWMATE = contractChange("card-answered-by-crewmate");

/** Strict older desktops need fields removed; readers without annotations keep a readable note. */
export function threadLinesFor(
  value: unknown,
  reads: {
    sharing: boolean;
    annotations: boolean;
    through?: boolean;
    skipped?: boolean;
    places?: boolean;
    sent?: boolean;
    sentFiles?: boolean;
  },
): unknown {
  if (Array.isArray(value)) return value.map((entry) => threadLinesFor(entry, reads));
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.messages))
    return Array.isArray(record.cards)
      ? { ...record, cards: record.cards.map((card) => threadLinesFor(card, reads)) }
      : value;
  // A reader from before `card-answer-skipped` reads answers strictly.
  const answers = (value: unknown) => (reads.skipped === false ? withoutSkipped(value) : value);
  return {
    ...record,
    ...("answers" in record ? { answers: answers(record.answers) } : {}),
    messages: record.messages.map((message) => {
      if (!message || typeof message !== "object") return message;
      const {
        contributor,
        answersMessage,
        clarification,
        notes,
        through,
        sent,
        files,
        words,
        ...line
      } = message as Record<string, unknown>;
      // A reader without the file rows reads the captain's words and the files' names, never the preview.
      if (
        !reads.sentFiles &&
        Array.isArray(files) &&
        typeof words === "string" &&
        typeof line.text === "string"
      )
        line.text = shownLineText({
          text: line.text,
          words,
          files: files as SentFile[],
          sent: sent as SentPictures | undefined,
        });
      return {
        ...line,
        ...("answers" in line ? { answers: answers(line.answers) } : {}),
        ...(reads.through && through ? { through } : {}),
        ...(reads.sent && sent ? { sent } : {}),
        ...(reads.sentFiles && files ? { files } : {}),
        ...(reads.sentFiles && words !== undefined ? { words } : {}),
        ...(reads.sharing ? { contributor, answersMessage, clarification } : {}),
        ...(reads.annotations
          ? notes
            ? reads.places === false && Array.isArray(notes)
              ? withoutPlaces(line.text, notes as CardNote[])
              : { notes }
            : {}
          : notes && Array.isArray(notes)
            ? {
                text: [line.text, ...noteTexts(notes as CardNote[])].filter(Boolean).join("\n"),
              }
            : {}),
      };
    }),
  };
}

/**
 * A view reads the look strictly, so each choice added after it - the
 * language (`language-choice`) and the fonts (`font-choice`) when it is
 * older than major 16, and the ambient music (`ambient-music`) - is left out
 * of the look it is pushed or answered when its hello does not list that
 * name; a view keeps its own look and never needs the home's. Where
 * devices find a home is read as strictly, so a Windows home's
 * `addsByAddress` (`device-adds-by-address`) is left out the same way, and
 * so are a device's `updateWork` (`work-update-saving`), `updating`
 * (`computer-updating`), `restarting` (`computer-restarting`) and
 * `systemPackage` (`system-package-hello`), `ownName` (`device-saved-names`), `packageOrder`, `packageLine`
 * and `packageLineUbuntu` (`package-install-order`) on the device list, and an update question's
 * `line` (`package-install-order`) and a password question's `continues` (`update-save-limit`),
 * whose answer then saves as Update does.
 */
export function lookFor(channel: string, value: unknown, unread: readonly string[]): unknown {
  if (unread.length === 0 || !value || typeof value !== "object") return value;
  if (channel === "inf:settings:appearance:get" || ADDRESS_CHANNELS.has(channel))
    return without(value, unread);
  if (devicesRead(channel, unread)) {
    const fields = DEVICE_FIELDS.filter((field) => unread.includes(field));
    // An update's question for the address carries the line by hand, and a
    // password asked again its name, which an older view's strict question
    // cannot read either.
    const asked =
      "asks" in value
        ? [
            ...(unread.includes("packageLine") ? ["line", "lineUbuntu"] : []),
            ...(unread.includes("updateLetGo") ? ["continues"] : []),
          ]
        : [];
    const drop = (device: unknown) => without(device, [...fields, ...asked]);
    return Array.isArray(value) ? value.map(drop) : drop(value);
  }
  if (channel === "inf:plugins:personal:list" || channel === "inf:plugins:personal") {
    return unread.includes(SETTINGS_READ) ? panelsWithoutSettingsRead(value) : value;
  }
  if (integrationRowsRead(channel, unread)) {
    type Listed = { integrations: object[]; signingIn?: object };
    const view = value as Partial<Listed> & { view?: Listed };
    const strip = (listed: Listed): object => {
      const rows = unread.includes("runsRevision")
        ? {
            ...(without(listed, ["refreshPending"]) as object),
            integrations: listed.integrations.map((row) => without(row, ["runsRevision"])),
          }
        : listed;
      return unread.includes("signInAttempt") && listed.signingIn
        ? { ...rows, signingIn: without(listed.signingIn, ["attempt"]) }
        : rows;
    };
    if (Array.isArray(view.integrations)) return strip(view as Listed);
    if (Array.isArray(view.view?.integrations)) return { ...view, view: strip(view.view) };
  }
  if (channel !== "inf:shell:preferences") return value;
  const look = value as Record<string, unknown>;
  return { ...look, appearance: without(look.appearance, unread) };
}

function panelsWithoutSettingsRead(value: object): unknown {
  const keep = (panel: { reads?: readonly string[] }) => !panel.reads?.includes(SETTINGS_READ);
  const snapshot = value as {
    extensions?: { reads?: string[] }[];
    drafts?: { reads?: string[] }[];
  };
  return {
    ...snapshot,
    ...(snapshot.extensions ? { extensions: snapshot.extensions.filter(keep) } : {}),
    ...(snapshot.drafts ? { drafts: snapshot.drafts.filter(keep) } : {}),
  };
}

/** A device list's answer or push, or a device's, holding a field the view cannot read. */
function devicesRead(channel: string, unread: readonly string[]): boolean {
  return channel.startsWith("inf:devices") && DEVICE_FIELDS.some((field) => unread.includes(field));
}

function integrationRowsRead(channel: string, unread: readonly string[]): boolean {
  return (
    (channel === "inf:integrations" || channel.startsWith("inf:integrations:")) &&
    (unread.includes("runsRevision") || unread.includes("signInAttempt"))
  );
}

function without(appearance: unknown, unread: readonly string[]): unknown {
  if (!appearance || typeof appearance !== "object") return appearance;
  return Object.fromEntries(
    Object.entries(appearance as Record<string, unknown>).filter(([key]) => !unread.includes(key)),
  );
}

export const FSEVENTSD_RESOURCE_READING = contractChange("fseventsd-resource-reading");
export const FSEVENTSD_AUTO_RESTART = contractChange("fseventsd-auto-restart");

function withoutFseventsdAction<T>(actions: T, ops: readonly string[]): T {
  if (!Array.isArray(actions)) return actions;
  return actions.filter((action) => !ops.includes(action?.effect?.op)) as T;
}

function unreadFseventsdOps(reads: CardReads): string[] {
  if (!reads.fseventsd)
    return [FSEVENTSD_RESTART_OP, FSEVENTSD_AUTO_RESTART_OP, FSEVENTSD_AUTO_OFF_OP];
  return reads.fseventsdAutomatic ? [] : [FSEVENTSD_AUTO_RESTART_OP, FSEVENTSD_AUTO_OFF_OP];
}

/** Which added card fields a view's card decoder reads. */
export type CardReads = {
  updates: boolean;
  ended: boolean;
  annotations: boolean;
  files: boolean;
  /** Whether the view reads a card file's origin (`MERGE_CARD_FILES`). */
  fileOrigins: boolean;
  through: boolean;
  skipped: boolean;
  /** Whether the view reads a note's place and page (`card-note-places.md`). */
  places: boolean;
  /** A card's declared live reads and views (`CARD_LIVE_READS`). */
  liveReads: boolean;
  /** A card answered by the crewmate that asked (`CARD_ANSWERED_BY_CREWMATE`). */
  answeredByCrewmate: boolean;
  /** A captain's line's pictures (`SENT_PICTURES`). */
  sent: boolean;
  /** A captain's line's text files and their own words (`SENT_FILES`). */
  sentFiles?: boolean;
  /** Whether the view leaves out its own steps lead for a body holding the host's (`PLAN_STEPS_IN_BODY`). */
  planSteps?: boolean;
  fseventsd?: boolean;
  /** Whether the view reads the automatic restart's op (`fseventsd-auto-restart.md`). */
  fseventsdAutomatic?: boolean;
};

/**
 * Keep old desktop strict card decoders working: a snapshot leaves out each
 * added field the view does not read. Phones already ignore optional JSON fields.
 */
export function legacyCardSnapshot(value: unknown, reads: CardReads): unknown {
  if (!Array.isArray(value) || readsEveryCardField(reads)) return value;
  return value.map(
    ({
      currentUpdateId,
      currentUpdateSeen,
      ended,
      files,
      reads: live,
      sql,
      answeredBy,
      actions,
      ...card
    }) => ({
      ...card,
      ...(!reads.planSteps && typeof card.body === "string"
        ? { body: withoutPlanStepsPanel(card.body) }
        : {}),
      actions: withoutFseventsdAction(actions, unreadFseventsdOps(reads)),
      ...(reads.updates ? { currentUpdateId, currentUpdateSeen } : {}),
      ...(reads.ended ? { ended } : {}),
      ...(reads.files && files
        ? {
            files: reads.fileOrigins
              ? files
              : (files as { origin?: unknown }[]).map(({ origin: _origin, ...file }) => file),
          }
        : {}),
      ...(reads.liveReads && live ? { reads: live } : {}),
      ...(reads.liveReads && sql ? { sql } : {}),
      // Such a view draws the card as before, with no reply row: it would put a
      // plain field beside a secret's masked one, whoever answers.
      ...(answeredBy &&
      (reads.answeredByCrewmate ||
        (answeredBy !== "crewmate" && !secretKeepFields({ ...card, actions })))
        ? { answeredBy }
        : {}),
    }),
  );
}

function readsEveryCardField(reads: CardReads): boolean {
  return (
    reads.updates &&
    reads.ended &&
    reads.files &&
    reads.fileOrigins &&
    reads.liveReads &&
    reads.answeredByCrewmate &&
    reads.planSteps === true &&
    reads.fseventsd === true &&
    reads.fseventsdAutomatic === true
  );
}

/**
 * Every channel a view may ask, or hears, whose answer carries card lines:
 * an older desktop reads each line strictly, so it gets them without who
 * wrote them.
 */
export const THREAD_CHANNELS = new Set([
  "inf:cards:show",
  "inf:cards:thread",
  "inf:cards:past",
  "inf:cards:show-past",
  "inf:cards:reply",
]);

function readsEveryLineField(reads: CardReads, sharedCards: boolean): boolean {
  return (
    sharedCards &&
    reads.annotations &&
    reads.through &&
    reads.skipped &&
    reads.places &&
    reads.sent &&
    reads.sentFiles === true
  );
}

/** An answer or push on `channel` with each card line as this view reads it. */
export function threadAnswerFor(
  channel: string,
  value: unknown,
  reads: CardReads,
  sharedCards: boolean,
): unknown {
  if (!THREAD_CHANNELS.has(channel) || readsEveryLineField(reads, sharedCards)) return value;
  return threadLinesFor(value, {
    sharing: sharedCards,
    annotations: reads.annotations,
    through: reads.through,
    skipped: reads.skipped,
    places: reads.places,
    sent: reads.sent,
    sentFiles: reads.sentFiles === true,
  });
}

export function cardPushFor(
  entry: JournalEntry,
  spelling: Spelling,
  reads: CardReads,
  sharedCards = true,
  actionReads: ActionReads = { taskAllow: true, keepGoing: true },
  unread: readonly string[] = [],
): string {
  const spelled = lookPushFor(entry, spelling, unread);
  const text = entry.channel.startsWith("inf:cards")
    ? frameWithoutUnreadActions(spelled, actionReads)
    : spelled;
  if (!readsEveryLineField(reads, sharedCards) && THREAD_CHANNELS.has(entry.channel)) {
    const frame = JSON.parse(text);
    return JSON.stringify({
      ...frame,
      payload: threadAnswerFor(entry.channel, frame.payload, reads, sharedCards),
    });
  }
  if (readsEveryCardField(reads) || entry.channel !== "inf:cards") return text;
  const frame = JSON.parse(text);
  return JSON.stringify({ ...frame, payload: legacyCardSnapshot(frame.payload, reads) });
}

/** A look pushed to a view, without the choices it cannot read (`lookFor`). */
function lookPushFor(entry: JournalEntry, spelling: Spelling, unread: readonly string[]): string {
  const spelled = pushFrameIn(entry, spelling);
  const looks =
    entry.channel === "inf:shell:preferences" ||
    entry.channel === "inf:plugins:personal" ||
    ADDRESS_CHANNELS.has(entry.channel) ||
    integrationRowsRead(entry.channel, unread) ||
    devicesRead(entry.channel, unread);
  if (unread.length === 0 || !looks) return spelled;
  const frame = JSON.parse(spelled);
  return JSON.stringify({ ...frame, payload: lookFor(entry.channel, frame.payload, unread) });
}

/** Decision models from any signed-in provider (`decision-providers.md`). */
export const DECISION_PROVIDERS = contractChange("decision-providers");
/** A provider's decision model asked one test question on a pick (`decision-checks.md`). */
export const DECISION_CHECKS = contractChange("decision-checks");
/** The answers that carry the Decisions view, which an older view reads strictly. */
const DECISIONS_CHANNELS = new Set([
  "inf:settings:decisions",
  "inf:settings:decisions:set",
  "inf:decisions:key:set",
  "inf:decisions:key:remove",
  "inf:decisions:use:set",
]);

/** The Decisions view as a view from before `decision-checks` or `decision-providers` reads it. */
export function decisionsFor(
  channel: string,
  value: unknown,
  changes: readonly string[] | null | undefined,
): unknown {
  if (listsChange(changes, DECISION_CHECKS) || !DECISIONS_CHANNELS.has(channel)) return value;
  const checked = decisionsViewBeforeChecks(value as DecisionsView);
  return listsChange(changes, DECISION_PROVIDERS) ? checked : decisionsViewBeforeProviders(checked);
}
