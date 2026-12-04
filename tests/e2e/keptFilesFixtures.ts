import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Closed tasks' working files already kept apart, as the Kept working files
 * folder holds them (docs/task-retention.md, "Keeping working files
 * longer"): each task's folder with its `.kept.json` entry and its evidence,
 * and the folder's `index.json` listing them.
 * @journey-area src/core/tasks/keptWorkingFiles.ts
 * @journey-area src/core/tasks/keptFilesStore.ts
 * @journey-area src/core/tasks/keptFilesFolder.ts
 */

/**
 * `keptAt` is when the files moved into the folder. Without it the app reads
 * them as kept before any Remove, so every recorded Remove deletes them
 * (`keptEntrySchema` in src/core/tasks/keptFilesFolder.ts).
 */
export type KeptTaskSeed = {
  key: string;
  closedAt: number;
  evidenceBytes: number;
  keptAt?: number;
};

export function seedKeptFiles(userDataDir: string, tasks: readonly KeptTaskSeed[]): string {
  const keptDir = join(userDataDir, "kept-files");
  mkdirSync(keptDir, { recursive: true, mode: 0o700 });
  const entries = tasks.map(({ key, closedAt, evidenceBytes, keptAt }) => {
    const entry = {
      taskId: `task-${key}`,
      key,
      closedAt,
      bytes: evidenceBytes,
      ...(keptAt !== undefined ? { keptAt } : {}),
    };
    mkdirSync(join(keptDir, key, "evidence"), { recursive: true, mode: 0o700 });
    writeFileSync(join(keptDir, key, "evidence", "after.png"), "x".repeat(evidenceBytes));
    writeFileSync(join(keptDir, key, ".kept.json"), JSON.stringify(entry));
    return entry;
  });
  writeFileSync(join(keptDir, "index.json"), JSON.stringify({ entries }));
  return keptDir;
}
