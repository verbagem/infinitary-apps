import type { AppDatabase } from "./db";

/**
 * A reader's offer row keeps the offer it was made from, whose choices an
 * older build cannot draw or act on, and a rule's standing answers key by an
 * offer's id; the migration changes no row, and its history row makes an
 * older build refuse the profile instead (docs/saved-data-compatibility.md,
 * "Reader offers").
 */
export function guardReaderOffers(_db: AppDatabase): void {}
