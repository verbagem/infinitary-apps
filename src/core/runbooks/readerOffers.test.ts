import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type RunbookManifest, runbookManifestSchema } from "@shared/runbooks";
import { describe, expect, it } from "vitest";
import type { SectionFiles } from "./cardSections";
import { offerRow, readOffers } from "./readerOffers";

// The approved plan for runbook-declared reader offers (INF-8889, part 2): a
// runbook words and combines the host's closed set of effects, and an offer
// the app cannot act on safely makes the runbook invalid instead of reaching a
// card. Each case starts from the built-in Outside work items runbook's own
// files and breaks one thing.
const ROOT = join(import.meta.dirname, "../../../resources/runbooks/outside-work-items");

function builtinFiles(): Record<string, string> {
  const files: Record<string, string> = {};
  for (const folder of ["messages", "offers"])
    for (const name of readdirSync(join(ROOT, folder)))
      files[`${folder}/${name}`] = readFileSync(join(ROOT, folder, name), "utf8");
  return files;
}

function builtinManifest(): Pick<RunbookManifest, "readerOffers"> {
  return runbookManifestSchema.parse(JSON.parse(readFileSync(join(ROOT, "runbook.json"), "utf8")));
}

function filesOf(files: Readonly<Record<string, string>>): SectionFiles {
  return {
    text(file, what) {
      const text = files[file];
      if (text === undefined)
        throw new Error(`${what} ${file} is not a file in the runbook's folder.`);
      return text;
    },
    messageNames() {
      return Object.keys(files)
        .filter((file) => file.startsWith("messages/"))
        .map((file) => file.slice("messages/".length))
        .sort();
    },
  };
}

/** Reads the built-in offers with `change` applied to the plan offer, and its files. */
function readChanged(
  change: (
    plan: NonNullable<RunbookManifest["readerOffers"]>[number],
    files: Record<string, string>,
  ) => void,
) {
  const manifest = builtinManifest();
  const files = builtinFiles();
  const plan = manifest.readerOffers?.find((offer) => offer.id === "plan");
  if (!plan) throw new Error("The built-in runbook declares no plan offer.");
  change(plan, files);
  return () => readOffers(filesOf(files), manifest);
}

describe("a runbook's reader offers", () => {
  it("files a row's brief with the goal and why the captain read", () => {
    const plan = readOffers(filesOf(builtinFiles()), builtinManifest()).find(
      (offer) => offer.declaration.id === "plan",
    );
    if (!plan) throw new Error("no plan offer");
    const row = offerRow(plan, {
      goal: "Exports keep each sheet's column widths.",
      why: "Two reporters lose their layout on every export.",
    });
    expect(row.brief).toContain("Goal: Exports keep each sheet's column widths.");
    expect(row.brief).toContain("Two reporters lose their layout on every export.");
    expect(row.choices.map((choice) => [choice.id, choice.effect])).toEqual([
      ["start", "file-and-start"],
      ["later", "file-for-later"],
      ["welcome", "file-nothing"],
      ["skip", "file-nothing"],
    ]);
    expect(row.words.en?.choices.welcome?.label).toBe("Welcome a pull request");
  });

  it("refuses an effect outside the host's closed set", () => {
    const read = readChanged((plan) => {
      (plan.choices[0] as { effect: string }).effect = "file-and-merge";
    });
    expect(read).toThrow(
      "The reader offer plan's choice start names effect file-and-merge; a choice may only file-and-start, file-for-later, file-nothing.",
    );
  });

  it("refuses a standing answer on a choice that files nothing", () => {
    const read = readChanged((plan) => {
      const welcome = plan.choices.find((choice) => choice.id === "welcome");
      if (welcome) welcome.stands = true;
    });
    expect(read).toThrow(
      "The reader offer plan's choice welcome files nothing, so it cannot stand.",
    );
  });

  it("refuses a kind of task that is not a read-only answer", () => {
    const read = readChanged((plan) => {
      plan.kind = "build";
    });
    expect(read).toThrow("The reader offer plan names kind build");
  });

  it("refuses an offer with no choice picked first, or two", () => {
    const none = readChanged((plan) => {
      for (const choice of plan.choices) delete choice.picked;
    });
    expect(none).toThrow("The reader offer plan needs exactly one choice picked first.");
    const two = readChanged((plan) => {
      for (const choice of plan.choices) choice.picked = true;
    });
    expect(two).toThrow("The reader offer plan needs exactly one choice picked first.");
  });

  it("refuses a word its English messages do not give", () => {
    const read = readChanged((_, files) => {
      const english = JSON.parse(files["messages/en.json"] ?? "{}");
      delete english.welcomeHelp;
      files["messages/en.json"] = JSON.stringify(english);
    });
    expect(read).toThrow(
      "The reader offer plan names welcomeHelp, which messages/en.json does not give.",
    );
  });

  it("refuses a brief that draws anything but the row's goal and why", () => {
    const read = readChanged((_, files) => {
      files["offers/plan.brief.md"] = `${files["offers/plan.brief.md"]}\nIssue: {{issue}}`;
    });
    expect(read).toThrow("The reader offer plan's brief offers/plan.brief.md uses {{issue}}");
  });

  it("refuses a brief that leaves out the why when a standing answer files it", () => {
    const read = readChanged((_, files) => {
      files["offers/plan.brief.md"] = "Goal: {{goal}}\n\n{{^standing}}Why: {{why}}{{/standing}}";
    });
    expect(read).toThrow(
      "The reader offer plan's brief offers/plan.brief.md must draw {{goal}} and {{why}} whether a click or a standing answer files it.",
    );
  });

  it("refuses a result schema the app cannot read", () => {
    const read = readChanged((plan, files) => {
      plan.result = "offers/plan.result.json";
      files["offers/plan.result.json"] = "[1, 2]";
    });
    expect(read).toThrow(
      "The reader offer plan's result schema offers/plan.result.json is not a JSON Schema the app reads",
    );
  });
});
