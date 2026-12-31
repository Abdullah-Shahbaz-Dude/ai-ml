import assert from "node:assert/strict";
import {
  advancePersonalTimer, createPersonalTimer, pausePersonalTimer, personalTimerKey,
  resetPersonalTimer, restorePersonalTimer, startPersonalBreak, startPersonalTimer,
} from "../src/lib/focus/personalTimer";

const min = 60_000;
const t = 1_700_000_000_000;

for (const [cycle, focus, rest] of [["classic", 25, 5], ["deep", 50, 10]] as const) {
  const idle = createPersonalTimer(cycle, t);
  assert.equal(idle.status, "idle");
  assert.equal(idle.remainingMs, focus * min);
  assert.equal(advancePersonalTimer(idle, t + focus * min), idle);
  assert.equal(startPersonalTimer(idle, t), idle, "new focus requires ID");
  const running = startPersonalTimer(idle, t, `${cycle}-first`);
  assert.equal(running.sessionId, `${cycle}-first`);
  assert.equal(running.deadlineAt, t + focus * min);
  const tick = advancePersonalTimer(running, t + 3 * min);
  assert.equal(tick.remainingMs, (focus - 3) * min);
  assert.equal(tick.deadlineAt, running.deadlineAt);
  const paused = pausePersonalTimer(tick, t + 4 * min);
  assert.equal(paused.status, "paused");
  assert.equal(paused.deadlineAt, null);
  assert.equal(paused.remainingMs, (focus - 4) * min);
  assert.equal(advancePersonalTimer(paused, t + 12 * min), paused);
  const resumed = startPersonalTimer(paused, t + 12 * min, "ignored-replacement");
  assert.equal(resumed.sessionId, running.sessionId);
  assert.equal(resumed.deadlineAt, t + (focus + 8) * min);
  const restored = restorePersonalTimer(JSON.stringify(resumed), t + 13 * min, "classic");
  assert.equal(restored.remainingMs, (focus - 5) * min);
  const complete = advancePersonalTimer(restored, t + (focus + 15) * min);
  assert.equal(complete.status, "complete");
  assert.equal(complete.phase, "focus");
  assert.equal(complete.sessionId, running.sessionId);
  assert.equal(complete.completedAt, resumed.deadlineAt);
  assert.equal(advancePersonalTimer(complete, t + (focus + 16) * min), complete);
  assert.deepEqual(restorePersonalTimer(JSON.stringify(complete), t + (focus + 17) * min, "classic"), complete);
  assert.equal(startPersonalTimer(complete, t + (focus + 16) * min, complete.sessionId!), complete);
  assert.equal(startPersonalBreak(restored, t + 14 * min), restored);
  const breakTimer = startPersonalBreak(complete, t + (focus + 16) * min);
  assert.equal(breakTimer.phase, "break");
  assert.equal(breakTimer.status, "running");
  assert.equal(breakTimer.sessionId, null);
  assert.equal(breakTimer.remainingMs, rest * min);
  const breakDone = advancePersonalTimer(breakTimer, breakTimer.deadlineAt!);
  assert.equal(breakDone.status, "complete");
  assert.equal(breakDone.sessionId, null);
  const newFocus = startPersonalTimer(breakDone, breakDone.completedAt!, `${cycle}-second`);
  assert.equal(newFocus.phase, "focus");
  assert.equal(newFocus.remainingMs, focus * min);
  assert.equal(newFocus.sessionId, `${cycle}-second`);
  assert.deepEqual(resetPersonalTimer(cycle, t + 20 * min), createPersonalTimer(cycle, t + 20 * min));
  const backwards = advancePersonalTimer(tick, t - 100);
  assert.equal(backwards.status, "paused");
  assert.equal(backwards.remainingMs, tick.remainingMs);
  assert.equal(backwards.completedAt, null);
  assert.equal(restorePersonalTimer(JSON.stringify(tick), t - 100, "classic").status, "paused");
  const stale = restorePersonalTimer(JSON.stringify(tick), t + 25 * 60 * min, cycle);
  assert.equal(stale.status, "paused");
  assert.equal(stale.remainingMs, tick.remainingMs);
  assert.equal(stale.completedAt, null);
  assert.deepEqual(restorePersonalTimer(JSON.stringify(tick), running.deadlineAt!, cycle),
    advancePersonalTimer(tick, running.deadlineAt!));
  for (const malformed of ["{", null, 17, {}, {...tick, remainingMs:-1}, {...tick, deadlineAt:0},
    {...tick, sessionId:null}, {...tick, version:2}, {...tick, lastUpdatedAt:NaN}, {...tick, status:"complete"}]) {
    assert.deepEqual(restorePersonalTimer(malformed, t, cycle), idle);
  }
}

assert.notEqual(personalTimerKey("student-A", "matric", {grade:"9th",board:"punjab"}), personalTimerKey("student-B", "matric", {grade:"9th",board:"punjab"}));
assert.notEqual(personalTimerKey("student-A", "matric", {grade:"9th",board:"punjab"}), personalTimerKey("student-A", "matric", {grade:"10th",board:"punjab"}));
assert.notEqual(personalTimerKey("student-A", "matric", {grade:"9th",board:"punjab"}), personalTimerKey("student-A", "matric", {grade:"9th",board:"fbise"}));
assert.notEqual(personalTimerKey("student-A", "matric"), personalTimerKey("student-A", "fsc1"));
assert.notEqual(personalTimerKey("a:b", "c"), personalTimerKey("a", "b:c"));
assert.notEqual(personalTimerKey(null, "c"), personalTimerKey("guest", "c"));
console.log("Personal focus timer checks passed: 25/50 focus, 5/10 break, running checkpoints, pause/resume, reset, completion, restoration, malformed/backward/stale protection, and scoped storage keys.");
