import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  allCommandIds,
  bindingLabel,
  COMMAND_IDS,
  catalogKeys,
  DEFAULT_BINDINGS,
  isCatalogCommand,
  type KeyBinding,
  keyHint,
  keysOf,
  type PanelCommand,
  panelCommandId,
} from "./keyboard";
import { bindingProblem, prefixOf, presetKeymap, resolveBindings, sameBinding } from "./keymap";
import { PRESET_IDS, presetKeys, presetsOffered, TMUX_PREFIX } from "./keyPresets";
import type { KeySystem } from "./platform";
import { parseSuggestedKey } from "./plugins/panelCards";

/**
 * INF-3547's accepted plan, piece 4: "Every preset key passes the same rules
 * as a person's key (Legacy's are grandfathered), and a test holds each
 * preset to 'no two commands that can work in the same place share a key'".
 */

/** The app's own Tasks panel's commands, read from its manifest as the window reads them. */
function tasksPanelCommands(): PanelCommand[] {
  const manifest = JSON.parse(
    readFileSync(join(__dirname, "../panels/now/manifest.json"), "utf8"),
  ) as {
    title: string;
    commands: { id: string; label: string; key?: string }[];
  };
  return manifest.commands.map((command) => {
    const chord = command.key === undefined ? null : parseSuggestedKey(command.key);
    return {
      id: panelCommandId("now", command.id),
      label: command.label,
      panel: manifest.title,
      keys: chord ? [chord as KeyBinding] : [],
      own: true as const,
    };
  });
}

const SYSTEMS: readonly KeySystem[] = ["mac", "ctrl"];

function catalogHas(id: string, binding: KeyBinding, system: KeySystem): boolean {
  return isCatalogCommand(id) && catalogKeys(id, system).some((old) => sameBinding(old, binding));
}

describe("each preset", () => {
  const panels = tasksPanelCommands();

  for (const system of SYSTEMS)
    for (const preset of PRESET_IDS) {
      it(`${preset} on ${system}: every key it gives works, and none is shared where both work`, () => {
        const bindings = resolveBindings(presetKeymap(preset), panels, system);
        for (const id of allCommandIds(panels)) {
          const own = presetKeys(preset, id, system);
          // A panel's command the preset leaves alone keeps its suggestion.
          if (own.length === 0) continue;
          const kept = keysOf(bindings, id);
          for (const binding of own) {
            expect(
              kept.some((key) => sameBinding(key, binding)),
              `${id} keeps ${JSON.stringify(binding)}`,
            ).toBe(true);
            // The catalog's own keys are Legacy's, kept as they always were.
            if (!catalogHas(id, binding, system))
              expect(
                bindingProblem(binding, id, panels, system, prefixOf(presetKeymap(preset))),
                `${id}`,
              ).toBeNull();
          }
        }
      });
    }

  // The captain, on Vim: "most of the tooltip i'm seeing across the app still
  // tell me the legacy bindings", then the pick "Show each preset's own keys
  // first". A hint shows a command's first key, so a preset lists its own key
  // before any it keeps from Legacy.
  for (const system of SYSTEMS)
    for (const preset of PRESET_IDS) {
      it(`${preset} on ${system}: a hint names the preset's own key before a kept Legacy one`, () => {
        const bindings = resolveBindings(presetKeymap(preset), panels, system);
        const legacy = resolveBindings(presetKeymap("legacy"), panels, system);
        for (const id of allCommandIds(panels)) {
          const kept = keysOf(legacy, id);
          // Every key Legacy gives is its own, so its hint names one of them.
          const own =
            preset === "legacy"
              ? keysOf(bindings, id)
              : keysOf(bindings, id).filter((key) => !kept.some((old) => sameBinding(old, key)));
          if (own.length === 0) continue;
          const labels = own.map((key) => bindingLabel(key, system));
          expect(labels, `${id}'s hint`).toContain(keyHint(id, bindings, system));
        }
      });
    }

  // INF-8998's plan: in Vim and tmux, n and ⇧N step through a card's matches
  // outside a text field, beside ⌘G and ⇧⌘G, and / finds in the shown card or
  // a task while Find a task keeps ⇧⌘F; the other presets keep their keys.
  it("gives Vim and tmux n, ⇧N and / for finding, and no other preset", () => {
    const n = { key: "n", when: "not-typing" } as const;
    const shiftN = { key: "n", shift: true, when: "not-typing" } as const;
    const slash = { key: "/", when: "not-typing" } as const;
    for (const preset of ["vim", "tmux"] as const) {
      const bindings = resolveBindings(presetKeymap(preset), panels);
      expect(keysOf(bindings, "cards.find-next")).toEqual([n, { key: "g", meta: true }]);
      expect(keysOf(bindings, "cards.find-previous")).toEqual([
        shiftN,
        { key: "g", meta: true, shift: true },
      ]);
      expect(keysOf(bindings, "cards.find-or-task")).toEqual([slash]);
      expect(keysOf(bindings, panelCommandId("now", "find"))).toContainEqual({
        key: "f",
        meta: true,
        shift: true,
      });
      expect(keysOf(bindings, panelCommandId("now", "find"))).not.toContainEqual(slash);
    }
    for (const preset of ["emacs", "vscode", "legacy"] as const)
      for (const id of ["cards.find-next", "cards.find-previous", "cards.find-or-task"] as const)
        expect(presetKeys(preset, id)).toEqual(DEFAULT_BINDINGS[id]);
  });

  it("Legacy is the catalog's own keys", () => {
    for (const id of COMMAND_IDS) expect(presetKeys("legacy", id)).toEqual(DEFAULT_BINDINGS[id]);
  });

  it("keeps ⌘1 to ⌘4 as the answer keys in every preset", () => {
    for (const preset of PRESET_IDS)
      for (const id of [
        "cards.choice-1",
        "cards.choice-2",
        "cards.choice-3",
        "cards.choice-4",
      ] as const)
        expect(presetKeys(preset, id)).toEqual(DEFAULT_BINDINGS[id]);
  });

  it("offers Legacy only where the profile had it", () => {
    expect(presetsOffered(false)).toEqual(["vim", "emacs", "vscode", "tmux"]);
    expect(presetsOffered(true)).toEqual(["vim", "emacs", "vscode", "tmux", "legacy"]);
  });
});

/**
 * INF-3547's accepted plan, piece 6: "a tmux preset of Vim's plain keys plus
 * a Ctrl+B prefix layer that works anywhere", where "Ctrl+B stops being page
 * up because it is the prefix".
 */
describe("tmux", () => {
  const ctrlB = TMUX_PREFIX;
  for (const system of SYSTEMS)
    it(`on ${system}, keeps Vim's plain keys and adds ⌃B, then a key, anywhere`, () => {
      expect(presetKeys("tmux", "move.down", system)).toEqual(
        presetKeys("vim", "move.down", system),
      );
      expect(presetKeys("tmux", "cards.next", system)).toContainEqual({
        ...ctrlB,
        second: { key: "n" },
      });
      expect(presetKeys("tmux", "regions.left", system)).toContainEqual({
        ...ctrlB,
        second: { key: "ArrowLeft" },
      });
      expect(presetKeys("tmux", "move.page-up", system)).not.toContainEqual(
        expect.objectContaining({ key: "b", ctrl: true }),
      );
    });

  it("gives ⌃B back to Vim's page up once the prefix is another key", () => {
    const ctrlA = { key: "a", ctrl: true };
    expect(presetKeys("tmux", "move.page-up", "mac", ctrlA)).toEqual(
      presetKeys("vim", "move.page-up", "mac"),
    );
    expect(presetKeys("tmux", "cards.next", "mac", ctrlA)).toContainEqual({
      ...ctrlA,
      second: { key: "n" },
    });
  });
});
