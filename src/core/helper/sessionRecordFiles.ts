import { isAbsolute, relative, sep } from "node:path";
import { type DueFile, rewriteDueOutsideData } from "../integrations";

/** A record's path under its task's `sessions` folder, slash-separated; none outside it. */
export function recordName(sessions: string, path: string | undefined): string | undefined {
  if (!path) return undefined;
  const name = relative(sessions, path);
  if (!name || name.startsWith("..") || isAbsolute(name)) return undefined;
  return name.split(sep).join("/");
}

export function rewriteSessionRecords(
  sessions: string,
  due: readonly DueFile[],
  rule: Parameters<typeof rewriteDueOutsideData>[1],
  legacy: Parameters<typeof rewriteDueOutsideData>[2],
): { changed: string[]; replaced: number } {
  const changed: string[] = [];
  let replaced = 0;
  for (const found of due) {
    const count = rewriteDueOutsideData(found, rule, legacy);
    if (count === 0) continue;
    replaced += count;
    const name = recordName(sessions, found.file);
    if (name) changed.push(name);
  }
  return { changed, replaced };
}
