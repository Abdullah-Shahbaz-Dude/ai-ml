import assert from "node:assert/strict";
import { getRoomClock } from "../src/lib/focus/clock";
import {
  SHARED_BOUNDARY_GRACE_MS,
  advanceSharedParticipation as advance,
  joinSharedNext as next,
  joinSharedRemaining as remaining,
  restoreSharedParticipation as restore,
  sharedParticipationKey as key,
} from "../src/lib/focus/sharedParticipation";

const cycle = "classic";
const room = "fsc1";
const t = 1_800_000 * 10;
const duration = getRoomClock(t, cycle).focusMs;
const breakTime = t + duration;
const start = t + 1_800_000;
const end = start + duration;
const waiting = next(cycle, room, t + 13_000, "session-full");
assert.equal(waiting.startAt, start);
assert.equal(waiting.endAt, end);
assert.equal(advance(waiting, start - 1).status, "waiting");
const tracking = advance(waiting, start + 1000);
assert.equal(tracking.status, "tracking");
assert.equal(advance(tracking, end - 1).status, "tracking");
const completed = advance(tracking, end);
assert.equal(completed.status, "completed");
assert.equal(completed.sessionId, "session-full");
assert.equal(advance(completed, end + 1000), completed);
assert.equal(advance(completed, start + 3_600_000), completed);
assert.equal(advance(waiting, start + SHARED_BOUNDARY_GRACE_MS + 1).status, "expired");
assert.equal(advance(waiting, end).status, "expired");
assert.equal(advance(tracking, start + 1_800_000).status, "expired");
assert.equal(advance(tracking, start - 1).status, "expired");
assert.equal(next(cycle, room, t, "next-exact").startAt, start);
assert.equal(next(cycle, room, breakTime, "next-break").startAt, start);
const late = remaining(cycle, room, t + 10000);
assert.equal(late.status, "remaining");
assert.equal(late.sessionId, null);
assert.equal(awake(late, breakTime), "expired");
assert.equal(remaining(cycle, room, breakTime).status, "expired");
assert.equal(advance(late, start).status, "expired");
assert.equal(restore(JSON.stringify(waiting), start - 100, cycle, room)?.status, "waiting");
assert.equal(restore(waiting, start + 1_000, cycle, room)?.status, "tracking");
assert.equal(restore(waiting, start + 2_001, cycle, room)?.status, "expired");
assert.equal(restore(tracking, start + 10_000, cycle, room)?.status, "tracking");
assert.equal(restore(tracking, end, cycle, room)?.status, "expired");
assert.equal(restore(tracking, start - 1, cycle, room)?.status, "expired");
assert.equal(restore(completed, end + 100, cycle, room)?.sessionId, "session-full");
assert.equal(restore(waiting, start, "deep", room), null);
assert.equal(restore(waiting, start, cycle, "stem"), null);
assert.equal(restore("{", start, cycle, room), null);
assert.equal(restore({...waiting, endAt: end + 10}, start, cycle, room), null);
assert.equal(restore({...waiting, sessionId: null}, start, cycle, room), null);
assert.equal(restore({...tracking, lastObservedAt: start - 1}, start, cycle, room), null);
assert.notEqual(key("owner", room, "punjab:11th"), key("owner2", room, "punjab:11th"));
assert.notEqual(key("owner", room, "punjab:11th"), key("owner", room, "punjab:12th"));
assert.notEqual(key("owner", room, "punjab:11th"), key("owner", "stem", "punjab:11th"));
const deep = next("deep", room, t, "deep-session");
assert.equal(deep.startAt % 3_600_000, 0);
assert.equal(deep.endAt - deep.startAt, 50 * 60_000);
assert.equal(advance(advance(deep, deep.startAt), deep.endAt).status, "completed");
console.log("Shared focus participation checks passed (full and late, both cycles, waiting/missed start, stale/reversed time, reload, room/cycle cancellation, terminal ID and owner/scope isolation).");

function awake(state: ReturnType<typeof remaining>, now: number) {
  return advance(state, now).status;
}
