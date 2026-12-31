"use client";

import Link from "next/link";
import TimerOnlyOverlay from "./TimerOnlyOverlay";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ClipboardCopy, LockKeyhole, RefreshCw, UsersRound, Volume2, VolumeX } from "lucide-react";
import { formatClock, getRoomClock } from "@/lib/focus/clock";
import { playFocusChime } from "@/lib/focus/chime";
import { cycleDurations } from "@/lib/focus/rooms";
import { FOCUS_PULSES, type FocusCycleKind, type FocusPulse } from "@/lib/focus/types";

export type GroupFocusRoomProps = {
  user: { id: string; name?: string | null } | null;
  /** UI hint only; the API checks paid hosting entitlement independently. */
  isPro: boolean;
  authReady?: boolean;
};

type Member = { id: string; displayName: string; pulse: FocusPulse | null; lastSeenAt: number };
type Room = {
  id: string;
  cycle: FocusCycleKind;
  serverNow: number;
  cycleStartedAt: number;
  expiresAt: number;
  isHost: boolean;
  selfMemberId: string;
  members: Member[];
};
type VerifiedRoom = { room: Room; receivedAt: number; owner: string };
type ResponseData = { room?: Room; inviteToken?: string; ok?: boolean; error?: string };

const ROOT = "/api/focus/groups";
const POLL_MS = 20_000;
const FRESH_MS = 45_000;
const INVITE_PREFIX = "#focus-invite=";
const PENDING_INVITE_KEY = "toi-private-focus-invite-v1";
const PENDING_INVITE_TTL_MS = 15 * 60_000;
type PendingInvite = { token: string; expiresAt: number };
const PULSE_EMOJI: Record<FocusPulse, string> = {
  focused: "🎯",
  stuck: "🙋",
  break: "☕",
  done: "✅",
};
const PULSE_LABELS: Record<FocusPulse, string> = {
  focused: "Focused",
  stuck: "Stuck",
  break: "On a break",
  done: "Done",
};
const panel = "rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#0d0d0d]";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-500 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:text-slate-200 dark:hover:text-[#00D2B4]";
const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-[#00D2B4] px-4 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#00BCA2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 disabled:cursor-not-allowed disabled:opacity-50";
const storeKey = (owner: string) => `toi-private-focus-room-v1:${owner}`;
const endpoint = (id: string) => `${ROOT}/${encodeURIComponent(id)}`;
const isTime = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

/** Invitation secrets stay in fragments or POST bodies, never query strings. */
export function getGroupFocusInvite(hash: string): string {
  if (!hash.startsWith(INVITE_PREFIX)) return "";
  try {
    const token = decodeURIComponent(hash.slice(INVITE_PREFIX.length));
    return token.length > 0 && token.length <= 512 ? token : "";
  } catch {
    return "";
  }
}

/** A pending invitation survives only the public focus page's same-tab login round trip. */
function readPendingGroupFocusInvite(now = Date.now()): PendingInvite | null {
  if (typeof window === "undefined" || window.location.pathname !== "/focus-rooms") return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_INVITE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<PendingInvite>;
    if (!value || typeof value.token !== "string" || value.token.length < 1 || value.token.length > 512 ||
        !isTime(value.expiresAt) || value.expiresAt <= now || value.expiresAt > now + PENDING_INVITE_TTL_MS) {
      window.sessionStorage.removeItem(PENDING_INVITE_KEY);
      return null;
    }
    return { token: value.token, expiresAt: value.expiresAt };
  } catch {
    try { window.sessionStorage.removeItem(PENDING_INVITE_KEY); } catch { /* Storage unavailable. */ }
    return null;
  }
}

/** Parent can select Shared mode after a same-tab sign-in without reading any token. */
export function hasPendingGroupFocusInvite(now = Date.now()): boolean {
  return !!readPendingGroupFocusInvite(now);
}

/** Save only on the public join page. Do not extend the TTL when re-reading the same invite. */
export function savePendingGroupFocusInvite(token: string, now = Date.now()): PendingInvite | null {
  if (typeof window === "undefined" || window.location.pathname !== "/focus-rooms" ||
      !token || token.length > 512) return null;
  const existing = readPendingGroupFocusInvite(now);
  if (existing?.token === token) return existing;
  const value = { token, expiresAt: now + PENDING_INVITE_TTL_MS };
  try {
    window.sessionStorage.setItem(PENDING_INVITE_KEY, JSON.stringify(value));
    return value;
  } catch { return null; }
}

export function clearPendingGroupFocusInvite(): void {
  if (typeof window === "undefined" || window.location.pathname !== "/focus-rooms") return;
  try { window.sessionStorage.removeItem(PENDING_INVITE_KEY); } catch { /* Storage unavailable. */ }
  if (getGroupFocusInvite(window.location.hash)) {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  }
}

/** Capture the hash in same-tab storage, then remove it from the browser URL. */
export function recoverGroupFocusInvite(now = Date.now()): PendingInvite | null {
  if (typeof window === "undefined" || window.location.pathname !== "/focus-rooms") return null;
  const fromHash = getGroupFocusInvite(window.location.hash);
  if (!fromHash) return readPendingGroupFocusInvite(now);
  const stored = savePendingGroupFocusInvite(fromHash, now);
  if (stored) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  return stored;
}

export function getGroupFocusClock(room: Pick<Room, "cycle" | "cycleStartedAt">, serverNow: number) {
  return getRoomClock(Math.max(0, serverNow - room.cycleStartedAt), room.cycle);
}

/** Require a complete authenticated server snapshot; never synthesize room members. */
export function isVerifiedGroupRoom(value: unknown): value is Room {
  if (!value || typeof value !== "object") return false;
  const room = value as Partial<Room>;
  return typeof room.id === "string" && room.id.length > 0 &&
    (room.cycle === "classic" || room.cycle === "deep") &&
    isTime(room.serverNow) && isTime(room.cycleStartedAt) && isTime(room.expiresAt) &&
    room.cycleStartedAt <= room.serverNow && room.cycleStartedAt < room.expiresAt &&
    typeof room.isHost === "boolean" && typeof room.selfMemberId === "string" &&
    Array.isArray(room.members) && room.members.length <= 12 &&
    room.members.some(member => member?.id === room.selfMemberId) &&
    room.members.every(member => member != null && typeof member.id === "string" &&
      typeof member.displayName === "string" && isTime(member.lastSeenAt) &&
      (member.pulse === null || FOCUS_PULSES.includes(member.pulse)));
}

async function api(path: string, options: RequestInit = {}): Promise<ResponseData> {
  const response = await fetch(path, {
    ...options,
    cache: "no-store",
    credentials: "same-origin",
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || typeof data !== "object") {
    const message = typeof data?.error === "string" ? data.error : "The private room is unavailable. Please try again.";
    throw Object.assign(new Error(message), { status: response.status });
  }
  return data as ResponseData;
}

const getSavedRoom = (owner: string) => {
  try { return window.sessionStorage.getItem(storeKey(owner)); } catch { return null; }
};
const setSavedRoom = (owner: string, id: string | null) => {
  try {
    if (id) window.sessionStorage.setItem(storeKey(owner), id);
    else window.sessionStorage.removeItem(storeKey(owner));
  } catch { /* Storage is optional; membership always comes from the server. */ }
};

export default function GroupFocusRoom({ user, isPro, authReady = true }: GroupFocusRoomProps) {
  const userId = user?.id ?? null;
  const ownerRef = useRef(userId);
  ownerRef.current = userId;
  const [cycle, setCycle] = useState<FocusCycleKind>("classic");
  const [joinToken, setJoinToken] = useState("");
  const [verified, setVerified] = useState<VerifiedRoom | null>(null);
  const [invite, setInvite] = useState<{ owner: string; roomId: string; token: string } | null>(null);
  const [now, setNow] = useState(0);
  const [sound, setSound] = useState(true);
  const [timerOnly,setTimerOnly]=useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [syncFailed, setSyncFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checkingSaved, setCheckingSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const roomRef = useRef<VerifiedRoom | null>(null);
  const actionRef = useRef(false);
  const pollingRef = useRef(false);
  const phaseRef = useRef<{ roomId: string; phase: "focus" | "break" } | null>(null);
  const inviteFieldRef = useRef<HTMLInputElement | null>(null);
  const state = verified?.owner === userId ? verified : null;
  const room = state?.room ?? null;
  const elapsedSinceReceipt = state ? Math.max(0, now - state.receivedAt) : Infinity;
  const serverNow = room ? room.serverNow + elapsedSinceReceipt : 0;
  const expired = !!room && serverNow >= room.expiresAt;
  const fresh = !!room && !syncFailed && elapsedSinceReceipt <= FRESH_MS && !expired;
  const clock = useMemo(() => room ? getGroupFocusClock(room, serverNow) : null, [room, serverNow]);
  const ownMember = room?.members.find(member => member.id === room.selfMemberId);
  const activeMembers = fresh && room ? room.members.filter(member => serverNow - member.lastSeenAt <= FRESH_MS && member.lastSeenAt <= serverNow) : [];
  const activeInvite = invite?.owner === userId && invite.roomId === room?.id ? invite.token : null;

  const accept = useCallback((data: ResponseData, owner: string, expectedRoom?: string) => {
    if (ownerRef.current !== owner) return false;
    if (!isVerifiedGroupRoom(data.room) || (expectedRoom && data.room.id !== expectedRoom) ||
        !data.room.members.some(member => member.id === data.room?.selfMemberId)) {
      throw new Error("The server did not confirm your membership. No room data was displayed.");
    }
    const receivedAt = performance.now();
    const next = { room: data.room, owner, receivedAt };
    roomRef.current = next;
    setVerified(next);
    setNow(receivedAt);
    setSavedRoom(owner, data.room.id);
    setSyncFailed(false);
    return true;
  }, []);

  const exit = useCallback((owner: string) => {
    if (ownerRef.current !== owner) return;
    roomRef.current = null;
    setVerified(null);
    setInvite(null);
    setCopied(false);
    setSyncFailed(false);
    phaseRef.current = null;
    setSavedRoom(owner, null);
  }, []);

  useEffect(() => {
    let expiryTimer: number | undefined;
    const readInvite = () => {
      if (expiryTimer !== undefined) window.clearTimeout(expiryTimer);
      const pending = recoverGroupFocusInvite();
      const token = pending?.token || getGroupFocusInvite(window.location.hash);
      if (token) setJoinToken(token);
      if (pending) {
        expiryTimer = window.setTimeout(() => {
          // Only clear the token still held by this pending invitation.
          // If a new link arrived meanwhile, its independent TTL is retained.
          if (!hasPendingGroupFocusInvite()) {
            clearPendingGroupFocusInvite();
            setJoinToken(current => current === pending.token ? "" : current);
          }
        }, Math.max(0, pending.expiresAt - Date.now()));
      }
    };
    readInvite();
    window.addEventListener("hashchange", readInvite);
    return () => {
      if (expiryTimer !== undefined) window.clearTimeout(expiryTimer);
      window.removeEventListener("hashchange", readInvite);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    roomRef.current = null;
    setVerified(null);
    setInvite(null);
    setError(null);
    setNotice(null);
    setSyncFailed(false);
    setCheckingSaved(false);
    phaseRef.current = null;
    if (!userId || !authReady) return;
    const saved = getSavedRoom(userId);
    if (!saved) return;
    setCheckingSaved(true);
    void api(endpoint(saved)).then(data => {
      if (!cancelled) accept(data, userId, saved);
    }).catch(() => {
      if (!cancelled) {
        setSavedRoom(userId, null);
        setNotice("The previous room could not be verified. Join again with a current invitation.");
      }
    }).finally(() => { if (!cancelled) setCheckingSaved(false); });
    return () => { cancelled = true; };
  }, [userId, authReady, accept]);

  useEffect(() => {
    if (!room) return;
    const handle = window.setInterval(() => setNow(performance.now()), 250);
    return () => window.clearInterval(handle);
  }, [room?.id]);

  useEffect(() => {
    if (!room || !clock || !fresh) return;
    const previous = phaseRef.current;
    if (sound && previous?.roomId === room.id && previous.phase !== clock.phase) {
      try { playFocusChime(); } catch { /* Browser audio permissions may block sound. */ }
    }
    phaseRef.current = { roomId: room.id, phase: clock.phase };
  }, [room?.id, clock?.phase, fresh, sound]);

  const sync = useCallback(async (heartbeat: boolean) => {
    const current = roomRef.current;
    if (!current || ownerRef.current !== current.owner || actionRef.current || pollingRef.current) return;
    if (document.visibilityState !== "visible") return;
    pollingRef.current = true;
    try {
      const data = heartbeat ? await api(`${endpoint(current.room.id)}/presence`, {
        method: "POST", body: JSON.stringify({ pulse: null }),
      }) : await api(endpoint(current.room.id));
      if (roomRef.current?.room.id === current.room.id && roomRef.current.owner === current.owner &&
          !actionRef.current) accept(data, current.owner, current.room.id);
    } catch (cause) {
      if (ownerRef.current === current.owner && roomRef.current?.room.id === current.room.id) {
        const status = (cause as { status?: number }).status;
        if ([401,403,404,410].includes(status ?? 0)) {
          exit(current.owner);
          setError("Your private room is no longer available. Join again with a current invitation.");
        } else {
          setSyncFailed(true);
        }
      }
    } finally {
      pollingRef.current = false;
    }
  }, [accept, exit]);

  useEffect(() => {
    if (!room || expired) return;
    const timer = window.setInterval(() => { void sync(true); }, POLL_MS);
    const onVisibility = () => { if (document.visibilityState === "visible") void sync(true); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisibility); };
  }, [room?.id, expired, sync]);

  const perform = async (fn: (owner: string) => Promise<void>) => {
    if (!userId || actionRef.current || checkingSaved) return;
    if (pollingRef.current) { setNotice("Room is synchronizing. Please try again in a moment."); return; }
    const owner = userId;
    actionRef.current = true;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await fn(owner);
    } catch (cause) {
      if (ownerRef.current === owner) setError(cause instanceof Error ? cause.message : "Please try again.");
    } finally {
      actionRef.current = false;
      setBusy(false);
    }
  };

  const createRoom = () => void perform(async owner => {
    const data = await api(ROOT, { method: "POST", body: JSON.stringify({ cycle }) });
    if (accept(data, owner) && typeof data.inviteToken === "string" && data.inviteToken) {
      setInvite({ owner, roomId: data.room!.id, token: data.inviteToken });
      setNotice("Private room created. Copy the invitation to share it with the people you choose.");
    }
  });

  const cancelInvitation = () => {
    clearPendingGroupFocusInvite();
    setJoinToken("");
    setNotice(null);
    setError(null);
  };

  const joinRoom = () => void perform(async owner => {
    const value = joinToken.trim();
    // A copied invitation link may be pasted in the field; accept only its fragment.
    let token = value;
    try {
      const url = new URL(value);
      token = getGroupFocusInvite(url.hash);
    } catch { /* Plain invitation token. */ }
    if (!token || token.length > 512) throw new Error("Enter a valid invitation token or link.");
    const data = await api(`${ROOT}/join`, { method: "POST", body: JSON.stringify({ inviteToken: token }) });
    if (accept(data, owner)) {
      setInvite(null);
      setJoinToken("");
      clearPendingGroupFocusInvite();
      if (getGroupFocusInvite(window.location.hash)) {
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      }
      setNotice("You joined the private focus room.");
    }
  });

  const react = (pulse: FocusPulse) => void perform(async owner => {
    if (!room || !fresh) return;
    const data = await api(`${endpoint(room.id)}/presence`, { method: "POST", body: JSON.stringify({ pulse }) });
    accept(data, owner, room.id);
  });

  const manageInvite = (method: "POST" | "DELETE") => void perform(async owner => {
    if (!room?.isHost || !fresh) return;
    const data = await api(`${endpoint(room.id)}/invite`, { method });
    if (accept(data, owner, room.id)) {
      setInvite(method === "POST" && typeof data.inviteToken === "string" && data.inviteToken
        ? { owner, roomId: room.id, token: data.inviteToken } : null);
      setCopied(false);
      setNotice(method === "POST" ? "New invitation created. Previous invitation links no longer work." : "Invitation revoked. Existing members remain in the room.");
    }
  });

  const closeRoom = () => void perform(async owner => {
    if (!room?.isHost || !window.confirm("Close this private room for every member?")) return;
    await api(endpoint(room.id), { method: "DELETE" });
    exit(owner);
    setNotice("Private room closed.");
  });

  const copyInvite = async () => {
    if (!activeInvite) return;
    const link = `${window.location.origin}/focus-rooms${INVITE_PREFIX}${encodeURIComponent(activeInvite)}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      inviteFieldRef.current?.focus();
      inviteFieldRef.current?.select();
      setNotice("Copy the selected invitation link.");
    }
  };

  return (
    <section aria-label="Private shared focus room" className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#00D2B4] text-[#0F172A]"><LockKeyhole size={20} aria-hidden /></span>
        <div><h2 className="text-lg font-black tracking-tight">Private group focus</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Study together with a synchronized timer. A premium host creates the room; invited signed-in members can join without a paid plan.</p></div>
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-teal-200 bg-teal-50 p-3 text-sm text-teal-900 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-100">{notice}</p>}

      {!authReady || checkingSaved ? <div className={panel} role="status">Checking private room access…</div> :
        !userId ? <div className={panel}>
          <h3 className="font-extrabold">Sign in to join a private room</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Your account verifies your membership. {joinToken ? "This tab can retain your invitation for up to 15 minutes. Sign in, then confirm joining. If it is missing, reopen the invitation link." : "Sign in, then enter the invitation from your host."}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/login?redirect=%2Ffocus-rooms" className={primary}>Sign in</Link>
            {joinToken && <button type="button" className={secondary} onClick={cancelInvitation}>Cancel invitation</button>}
          </div>
        </div> : !room || !clock ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <div className={panel}>
            <h3 className="font-extrabold">Create a private room</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Choose the shared cycle. Your room supports up to 12 members and expires after 24 hours.</p>
            {isPro ? <>
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Shared cycle">
                {(["classic", "deep"] as const).map(kind => {
                  const duration = cycleDurations(kind);
                  return <button key={kind} type="button" disabled={busy} aria-pressed={cycle === kind} onClick={() => setCycle(kind)}
                    className={cycle === kind ? primary : secondary}>{duration.focusMinutes}/{duration.breakMinutes} min</button>;
                })}
              </div>
              <button className={`${primary} mt-4`} type="button" disabled={busy} onClick={createRoom}>Create room</button>
            </> : <div className="mt-4"><p className="text-sm font-semibold">Premium hosting is required to create a room.</p><Link href="/pricing" className={`${secondary} mt-3`}>View premium plans</Link></div>}
          </div>
          <form className={panel} onSubmit={event => { event.preventDefault(); joinRoom(); }}>
            <h3 className="font-extrabold">Join a private room</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Paste a current invitation link or token from your host.</p>
            <label className="mt-4 block text-xs font-bold" htmlFor="group-focus-token">Invitation link or token</label>
            <input id="group-focus-token" value={joinToken} onChange={event => setJoinToken(event.target.value)}
              autoComplete="off" spellCheck={false} maxLength={1024} disabled={busy}
              placeholder="Paste invitation" className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 text-sm focus:outline-2 focus:outline-teal-500 dark:border-neutral-700" />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="submit" className={primary} disabled={busy || !joinToken.trim()}>Join room</button>
              {joinToken && <button type="button" className={secondary} disabled={busy} onClick={cancelInvitation}>Cancel invitation</button>}
            </div>
          </form>
        </div>
      ) : (
        <>
          <div className={`${panel} text-center`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold dark:bg-neutral-800">{room.isHost ? "Host" : "Member"}</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">{expired ? "Room expired" : fresh ? "Synchronized with server" : "Connection not verified"}</span>
            </div>
            <p className="mt-6 text-sm font-bold uppercase tracking-widest text-teal-700 dark:text-[#00D2B4]">{expired ? "Room ended" : !fresh ? "Connection interrupted" : clock.phase === "focus" ? "Shared focus" : "Shared break"}</p>
            <div className="mt-2 text-5xl font-black tabular-nums tracking-tighter sm:text-6xl" aria-label={fresh ? "Shared timer remaining" : "Timer unavailable"}>{fresh ? formatClock(clock.remainingMs) : "—:—"}</div>
            <div className="mx-auto mt-4 h-1.5 max-w-sm overflow-hidden rounded-full bg-slate-200 dark:bg-neutral-800" aria-hidden="true"><div className="h-full bg-[#00D2B4]" style={{ width: `${fresh ? clock.progress * 100 : 0}%` }}/></div>
            <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 dark:text-slate-400">This room follows the same cycle for everyone. Personal Focus remains a separate study timer; joining does not record completed study minutes.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" className="rounded-xl bg-[#0F172A] px-3 py-2 text-sm font-bold text-white dark:border dark:border-slate-600" onClick={()=>setTimerOnly(true)} disabled={!fresh}>Enter focus mode</button>
              <button type="button" className={secondary} onClick={() => setSound(value => !value)} aria-pressed={sound}>{sound ? <Volume2 size={17} aria-hidden /> : <VolumeX size={17} aria-hidden />} Timer sound: {sound ? "On" : "Off"}</button>
              {!fresh && !expired && <button type="button" className={secondary} onClick={() => void sync(false)}><RefreshCw size={16} aria-hidden /> Reconnect</button>}
              <button type="button" className={secondary} disabled={busy} onClick={() => { exit(userId); setNotice("You exited the room. Your live presence will expire automatically."); }}>Exit room</button>
            </div>
          </div>
          {timerOnly&&<TimerOnlyOverlay title="Private group focus" subtitle="Shared study room" phase={!fresh?"Connection interrupted":clock.phase==="focus"?"Shared focus":"Shared break"} time={fresh?formatClock(clock.remainingMs):"—:—"} detail="Same synchronized timer for everyone in this room." progress={fresh?clock.progress:0} sound={sound} onSound={()=>setSound(v=>!v)} onExit={()=>setTimerOnly(false)} actionLabel="🎯 Focused" actionDisabled={!fresh||busy} actionPressed={ownMember?.pulse==="focused"} onAction={()=>react("focused")}/>}

          <div className="grid gap-3 lg:grid-cols-2">
            <div className={panel}>
              <div className="flex items-center gap-2"><UsersRound size={18} aria-hidden className="text-teal-700 dark:text-[#00D2B4]"/><h3 className="font-extrabold">Who’s studying</h3></div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Verified active room participants. Presence indicates a recent connection, not proof of reading or studying.</p>
              {!fresh ? <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Live participants cannot be verified right now.</p> :
                <>
                  <p className="mt-4 text-sm font-semibold">{activeMembers.length} recently connected {activeMembers.length === 1 ? "member" : "members"}</p>
                  {activeMembers.length ? <ul className="mt-2 divide-y divide-slate-100 dark:divide-neutral-800">{activeMembers.map(member => <li key={member.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                    <span className="min-w-0 break-words font-semibold">{member.displayName}{member.id === room.selfMemberId ? " (you)" : ""}</span>
                    <span className="shrink-0 text-xs text-slate-600 dark:text-slate-400">{member.pulse ? <><span aria-hidden="true">{PULSE_EMOJI[member.pulse]} </span>{PULSE_LABELS[member.pulse]}</> : "Connected"}</span>
                  </li>)}</ul> : <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No recently connected members were reported.</p>}
                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-neutral-800">
                    <p className="mb-2 text-xs font-bold">Share a status with your room</p>
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Room status">
                      {FOCUS_PULSES.map(pulse => <button key={pulse} type="button" aria-pressed={ownMember?.pulse === pulse}
                        className={ownMember?.pulse === pulse ? primary : secondary} disabled={busy} onClick={() => react(pulse)}><span aria-hidden="true">{PULSE_EMOJI[pulse]}</span> {PULSE_LABELS[pulse]}</button>)}
                    </div>
                  </div>
                </>}
            </div>

            {room.isHost && <div className={panel}>
              <h3 className="font-extrabold">Invite members</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Share only with people you want in this room. The invitation expires with the room.</p>
              {activeInvite && fresh && <div className="mt-4">
                <label htmlFor="group-focus-invite" className="text-xs font-bold">Invitation link</label>
                <input id="group-focus-invite" ref={inviteFieldRef} readOnly value={`${window.location.origin}/focus-rooms${INVITE_PREFIX}${encodeURIComponent(activeInvite)}`}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-transparent px-2 py-2 text-xs dark:border-neutral-700" />
                <button type="button" className={`${primary} mt-2`} onClick={() => void copyInvite()}>{copied ? <Check size={16} aria-hidden /> : <ClipboardCopy size={16} aria-hidden />}{copied ? "Copied" : "Copy invite"}</button>
              </div>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={secondary} disabled={busy || !fresh} onClick={() => manageInvite("POST")}>Create new invite</button>
                <button type="button" className={secondary} disabled={busy || !fresh} onClick={() => manageInvite("DELETE")}>Revoke invite</button>
              </div>
              <button type="button" disabled={busy || expired} className="mt-4 rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-500 disabled:opacity-50 dark:border-red-950 dark:text-red-300 dark:hover:bg-red-950" onClick={closeRoom}>Close room for everyone</button>
            </div>}
          </div>
        </>
      )}
    </section>
  );
}
