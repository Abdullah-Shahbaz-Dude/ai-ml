import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isFocusStudyDate,
  normalizeFocusSessionId,
  reconcileFocusTotals,
  sameFocusSessionPayload,
} from "./idempotency";
import { addDays, localStudyDate } from "./clock";
import { FOCUS_HISTORY_DAYS, normalizeFocusDailyTarget } from "./types";
import { logLocalSession, readLocalFocusState, loadLocalGoals, saveLocalGoals, setLocalDailyTarget, getOrCreateGuestName } from "./localStore";

const storeKey = "toi-focus-rooms-v2:guest";
const legacyKey = "toi-focus-rooms-v1";
const accountKey = (id: string) => "toi-focus-rooms-v2:account:" + encodeURIComponent(id);
const date = localStudyDate();
const uuid = (n: number) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const payload = {
  roomId: "stem" as const,
  cycleKind: "classic" as const,
  focusMinutes: 25,
  studyDate: date,
  isPro: false,
};

function withStorage(fn: (storage: Map<string, string>) => void, seed?: object) {
  const storage = new Map<string, string>();
  if (seed) storage.set(storeKey, JSON.stringify(seed));
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    },
  });
  try { fn(storage); }
  finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
}

test("validates canonical UUID and actual calendar date", () => {
  assert.equal(normalizeFocusSessionId("ABCD0000-0000-4000-8000-123456789ABC"), "abcd0000-0000-4000-8000-123456789abc");
  assert.equal(normalizeFocusSessionId("invalid"), null);
  assert.equal(normalizeFocusSessionId(123), null);
  assert.equal(normalizeFocusSessionId(null), null);
  assert.equal(isFocusStudyDate("2024-02-29"), true);
  assert.equal(isFocusStudyDate("2026-02-29"), false);
});

test("same canonical payload includes exact goal values and date", () => {
  const a = { ...payload, goals: [{ id: "g", text: "Read", done: true }] };
  assert.equal(sameFocusSessionPayload(a, { ...a, goals: [{ ...a.goals[0] }] }), true);
  assert.equal(sameFocusSessionPayload(a, { ...a, studyDate: addDays(date, -1) }), false);
  assert.equal(sameFocusSessionPayload(a, { ...a, goals: [{ ...a.goals[0], done: false }] }), false);
  assert.equal(sameFocusSessionPayload(a, { ...a, cycleKind: "deep" }), false);
});

test("free personal focus has no daily cap and duplicate credit never increments", () => {
  withStorage((storage) => {
    for (let i = 1; i <= 8; i++) {
      assert.deepEqual(logLocalSession({ ...payload, sessionId: uuid(i) }), { ok: true, created: true });
    }
    assert.deepEqual(logLocalSession({ ...payload, sessionId: uuid(8) }), { ok: true, created: false });
    assert.deepEqual(logLocalSession({ ...payload, sessionId: uuid(9) }), { ok: true, created: true });
    assert.equal(readLocalFocusState({ isAuthenticated: false, isPro: false, displayName: "Guest" }).remainingFreeSessions, null);
    const saved = JSON.parse(storage.get(storeKey)!).sessions;
    assert.equal(saved.length, 9);
    assert.equal(saved.reduce((total: number, row: { focusMinutes: number }) => total + row.focusMinutes, 0), 225);
  });
});

test("same local ID with changed room/cycle/date fails without adding credit", () => {
  withStorage((storage) => {
    assert.equal(logLocalSession({ ...payload, sessionId: uuid(1) }).ok, true);
    assert.equal(logLocalSession({ ...payload, roomId: "fsc1", sessionId: uuid(1) }).ok, false);
    assert.equal(logLocalSession({ ...payload, cycleKind: "deep", focusMinutes: 50, sessionId: uuid(1) }).ok, false);
    assert.equal(logLocalSession({ ...payload, studyDate: addDays(date, -1), sessionId: uuid(1) }).ok, false);
    assert.equal(JSON.parse(storage.get(storeKey)!).sessions.length, 1);
  });
});

test("legacy entries are preserved and legacy callers still log", () => {
  const old = { ...payload, completedAt: "2026-12-30T10:00:00.000Z" };
  withStorage((storage) => {
    assert.deepEqual(logLocalSession(payload), { ok: true, created: true });
    assert.deepEqual(logLocalSession({ ...payload, sessionId: uuid(2) }), { ok: true, created: true });
    assert.deepEqual(JSON.parse(storage.get(storeKey)!).sessions[0], old);
    assert.equal(JSON.parse(storage.get(storeKey)!).sessions.length, 3);
  }, { dailyTargetMinutes: 60, sessions: [old], goalsByRoom: {}, guestName: "Legacy" });
});

test("invalid IDs and dates do not write credit", () => {
  withStorage((storage) => {
    assert.equal(logLocalSession({ ...payload, sessionId: "bad" }).ok, false);
    assert.equal(logLocalSession({ ...payload, studyDate: "2026-02-29" }).ok, false);
    assert.equal(storage.has(storeKey), false);
  });
});

test("ledger reconciliation is idempotent and preserves historical totals", () => {
  const ledger = { focusMinutes: 75, sessionsCompleted: 2 };
  const repaired = reconcileFocusTotals({ focusMinutes: 25, sessionsCompleted: 1 }, ledger);
  assert.deepEqual(repaired, ledger);
  assert.deepEqual(reconcileFocusTotals(repaired, ledger), ledger);
  const historical = { focusMinutes: 100, sessionsCompleted: 4 };
  assert.deepEqual(reconcileFocusTotals(historical, ledger), historical);
  assert.deepEqual(reconcileFocusTotals(null, ledger), ledger);
});

test("guest and each account have isolated sessions, goals and targets; legacy mixture untouched", () => {
  withStorage((storage) => {
    const legacy = JSON.stringify({dailyTargetMinutes: 120, sessions: [{...payload, completedAt: "2026-12-30T12:00:00.000Z"}], goalsByRoom: {stem:[{id:"legacy",text:"Unknown owner",done:false}]}, guestName:"Former user"});
    storage.set(legacyKey, legacy);
    const accountA = uuid(101), accountB = uuid(102);
    const guestName = getOrCreateGuestName();
    assert.notEqual(guestName, "Former user");
    const goalA = [{ id: "a", text: "Account A goal", done: false }];
    const goalB = [{ id: "b", text: "Account B goal", done: false }];
    const guestGoal = [{ id: "g", text: "Guest goal", done: false }];
    saveLocalGoals("stem", goalA, accountA);
    saveLocalGoals("stem", goalB, accountB);
    saveLocalGoals("stem", guestGoal);
    setLocalDailyTarget(90, accountA);
    setLocalDailyTarget(120, accountB);
    assert.deepEqual(logLocalSession({...payload, sessionId:uuid(1), accountId:accountA}), {ok:true,created:true});
    assert.deepEqual(logLocalSession({...payload, sessionId:uuid(1), accountId:accountB}), {ok:true,created:true});
    assert.deepEqual(logLocalSession({...payload, sessionId:uuid(1)}), {ok:true,created:true});
    assert.deepEqual(loadLocalGoals("stem",accountA),goalA);
    assert.deepEqual(loadLocalGoals("stem",accountB),goalB);
    assert.deepEqual(loadLocalGoals("stem"),guestGoal);
    const read=(accountId?:string,isAuthenticated=Boolean(accountId)) => readLocalFocusState({isAuthenticated,isPro:false,displayName:"Learner",accountId});
    assert.equal(read(accountA).dailyTargetMinutes,90);
    assert.equal(read(accountB).dailyTargetMinutes,120);
    assert.equal(read().dailyTargetMinutes,60);
    assert.equal(read(accountA).history[0].sessionsCompleted,1);
    assert.equal(read(accountB).history[0].sessionsCompleted,1);
    assert.equal(read().history[0].sessionsCompleted,1);
    assert.equal(read(undefined,true).history.length,0);
    assert.equal(read(accountA,false).dailyTargetMinutes,60);
    assert.equal(storage.get(legacyKey),legacy);
    assert.equal(JSON.parse(storage.get(accountKey(accountA))!).sessions.length, 1);
    assert.equal(JSON.parse(storage.get(accountKey(accountB))!).sessions.length, 1);
  });
});

test("all accounts can use custom Focus targets within the original range", () => {
  withStorage((storage) => {
    const id = uuid(300);
    assert.equal(normalizeFocusDailyTarget(75),75);
    assert.equal(normalizeFocusDailyTarget(15),15);
    assert.equal(normalizeFocusDailyTarget(240),240);
    assert.equal(normalizeFocusDailyTarget(14),null);
    assert.equal(normalizeFocusDailyTarget(241),null);
    assert.equal(normalizeFocusDailyTarget(NaN),null);
    setLocalDailyTarget(75,id);
    setLocalDailyTarget(123);
    setLocalDailyTarget(241,id);
    setLocalDailyTarget(2);
    assert.equal(readLocalFocusState({accountId:id,isAuthenticated:true,isPro:false,displayName:"Learner"}).dailyTargetMinutes,75);
    assert.equal(readLocalFocusState({isAuthenticated:false,isPro:false,displayName:"Guest"}).dailyTargetMinutes,123);
    assert.equal(JSON.parse(storage.get(accountKey(id))!).dailyTargetMinutes,75);
  });
});

test("free and paid personal Focus both expose the same 56 calendar days, retain older records", () => {
  withStorage((storage) => {
    const id=uuid(301), today=localStudyDate();
    for(let i=0;i<60;i++) assert.equal(logLocalSession({...payload,accountId:id,studyDate:addDays(today,-i),sessionId:uuid(i+500)}).ok,true);
    const free=readLocalFocusState({accountId:id,isAuthenticated:true,isPro:false,displayName:"Learner"});
    const paid=readLocalFocusState({accountId:id,isAuthenticated:true,isPro:true,displayName:"Learner"});
    assert.equal(free.history.length,FOCUS_HISTORY_DAYS);
    assert.deepEqual(free.history,paid.history);
    assert.equal(free.history[0].studyDate,today);
    assert.equal(free.history.at(-1)?.studyDate,addDays(today,-55));
    assert.equal(free.currentStreak,60);
    assert.equal(JSON.parse(storage.get(accountKey(id))!).sessions.length,60);
  });
});
