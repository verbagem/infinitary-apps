import { expect, type Page, test } from "@playwright/test";
import { CardStore } from "../../src/core/storage/cardStore";
import { openDatabase } from "../../src/core/storage/db";
import * as m from "../../src/shared/i18n/messages.generated";
import type { KeyChord } from "../../src/shared/keyboard";
import { presetKeys } from "../../src/shared/keyPresets";
import { scratchDir } from "../helpers/scratchDirs";
import { THIS_DESKTOP } from "./desktop";
import { launchApp } from "./launch";
import { promptInput } from "./prompt";
import { nowFrame } from "./rails";
import { cardReply, showCard, shownEntry, stageAtRest } from "./stack";
import { focusOn, pressWindowKey, typeInto } from "./windowKeys";

/**
 * Vim's keys for finding in the shown card (INF-8998's plan; the captain's
 * ask: "when searching for content on a card, do we allow vim keybinds to
 * navigate search results?", and the answers "Move to the card, matches
 * still lit, so n and N step" and "Search the shown card; Find a task keeps
 * ⇧⌘F"): / opens Find on the shown card, Enter leaves the field for the card
 * with its matches still counted, n and ⇧N step through them, the window's
 * Find key goes back to the field, and with no card shown / finds a task.
 */

const TITLE = "Add a keyboard command to the catalog";
const BODY =
  "<p>Every feature works from the keyboard. A new command joins the catalog with one key.</p>" +
  "<details><summary>Evidence</summary><p>The Keyboard journey presses it by keys.</p></details>";

const findField = (page: Page) => shownEntry(page).locator("[data-card-find-field]");
const findCount = (page: Page) => shownEntry(page).locator("[data-card-find-count]");
const count = (current: number) => m.uiCardFindCount({ current: `${current}`, total: "4" });

test("Vim's / opens Find, Enter leaves for the card, and n and ⇧N step", async () => {
  const userDataDir = scratchDir("infinitary-card-find-keys-");
  const db = openDatabase(userDataDir);
  try {
    const store = new CardStore(db);
    store.upsert({
      id: "card-find",
      author: "firstmate",
      meta: "first mate",
      priority: 30,
      title: TITLE,
      body: BODY,
      status: "ready",
      createdAt: Date.now(),
      actions: [{ id: "go", label: "Approve", variant: "primary", default: true }],
    });
    store.appendMessage({
      cardId: "card-find",
      who: "captain",
      text: "Does the keyboard map change?",
    });
  } finally {
    db.close();
  }
  const { app, page, close } = await launchApp({
    userDataDir,
    withMockProvider: true,
    keys: "vim",
  });
  try {
    await showCard(page, TITLE);
    // Find waits for the card to come forward (docs/keyboard.md).
    await stageAtRest(page);

    await test.step("/ on the shown card opens Find", async () => {
      await focusOn(shownEntry(page));
      await pressWindowKey(app, "/");
      await expect(findField(page)).toBeFocused();
      await typeInto(findField(page), "keyboard");
      // Title, body, the folded section, then the thread's message.
      await expect(findCount(page)).toHaveText(count(1));
    });

    await test.step("Enter leaves the field for the card, the first match still current", async () => {
      await page.keyboard.press("Enter");
      await expect(shownEntry(page)).toBeFocused();
      await expect(findCount(page)).toHaveText(count(1));
    });

    await test.step("n and ⇧N step through the matches, and the field keeps its words", async () => {
      await pressWindowKey(app, "n");
      await expect(findCount(page)).toHaveText(count(2));
      await pressWindowKey(app, "n");
      await expect(findCount(page)).toHaveText(count(3));
      await pressWindowKey(app, "n", ["shift"]);
      await expect(findCount(page)).toHaveText(count(2));
      await expect(findField(page)).toHaveValue("keyboard");
      await expect(shownEntry(page)).toBeFocused();
    });

    await test.step("the window's Find key goes back to the field", async () => {
      const chord = presetKeys("vim", "cards.find", THIS_DESKTOP.keys).find(
        (key) => key.when !== "not-typing",
      ) as KeyChord;
      await pressWindowKey(app, chord.key, [
        ...(chord.meta ? (["meta"] as const) : []),
        ...(chord.ctrl ? (["control"] as const) : []),
        ...(chord.shift ? (["shift"] as const) : []),
      ]);
      await expect(findField(page)).toBeFocused();
      await expect(findCount(page)).toHaveText(count(2));
    });

    await test.step("with no card shown, / finds a task", async () => {
      await pressWindowKey(app, "Escape");
      await expect(findField(page)).toHaveCount(0);
      await focusOn(cardReply(page).field);
      await pressWindowKey(app, "Escape");
      await expect(shownEntry(page)).toBeFocused();
      await pressWindowKey(app, "q");
      await expect(shownEntry(page)).toHaveCount(0);
      // No card left: the main message takes focus, and Escape leaves it for the empty stage.
      await expect(promptInput(page)).toBeFocused();
      await pressWindowKey(app, "Escape");
      await expect(promptInput(page)).not.toBeFocused();
      await pressWindowKey(app, "/");
      await expect(nowFrame(page).locator("[data-now-query]")).toBeFocused();
    });
  } finally {
    await close();
  }
});
