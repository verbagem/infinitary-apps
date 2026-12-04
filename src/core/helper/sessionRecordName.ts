import { isAbsolute, relative, sep } from "node:path";

/** A record's path under its task's `sessions` folder, slash-separated; none outside it. */
export function recordName(sessions: string, path: string | undefined): string | undefined {
  if (!path) return undefined;
  const name = relative(sessions, path);
  if (!name || name.startsWith("..") || isAbsolute(name)) return undefined;
  return name.split(sep).join("/");
}
