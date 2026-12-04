import { PLACED_EVENTS_MAX_PER_REQUEST, type PlacedEventRecord } from "@shared/work";
import { contractChange } from "../connection/contractChanges";

export const ANTIGRAVITY_ON_COMPUTERS = contractChange("antigravity-on-computers");

/** An older home can keep the compatible prefix, but cannot acknowledge across a gap. */
export function compatiblePlacedEvents(
  outbox: readonly PlacedEventRecord[],
  through: number,
  takesAntigravity: boolean,
): PlacedEventRecord[] {
  const batch = outbox
    .filter((record) => record.seq > through)
    .slice(0, PLACED_EVENTS_MAX_PER_REQUEST);
  if (takesAntigravity) return batch;
  const firstUnknown = batch.findIndex(
    ({ event }) => event.type === "turn_ended" && event.state?.backend === "antigravity",
  );
  return firstUnknown === -1 ? batch : batch.slice(0, firstUnknown);
}
