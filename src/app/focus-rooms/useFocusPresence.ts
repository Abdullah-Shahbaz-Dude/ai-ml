"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tryCreateBrowserSupabaseClient } from "@/lib/focus/browserClient";
import { focusChannelName } from "@/lib/focus/rooms";
import type {
  FocusActivity,
  FocusPresencePayload,
  FocusPulse,
  FocusPulseBroadcast,
  FocusRoomId,
} from "@/lib/focus/types";

type PresenceState = Record<string, FocusPresencePayload[]>;

function flattenPresence(state: PresenceState): FocusPresencePayload[] {
  return Object.values(state)
    .flat()
    .filter((peer) => peer && typeof peer.presenceKey === "string");
}

export function useFocusPresence(params: {
  roomId: FocusRoomId;
  presenceKey: string;
  displayName: string;
  isGuest: boolean;
  isPro: boolean;
  activity: FocusActivity;
  enabled?: boolean;
  participating?: boolean;
}) {
  const [peers, setPeers] = useState<FocusPresencePayload[]>([]);
  const [connected, setConnected] = useState(false);
  const [realtimeAvailable, setRealtimeAvailable] = useState(false);
  const [recentPulse, setRecentPulse] = useState<FocusPulseBroadcast | null>(null);
  const channelRef = useRef<ReturnType<
    NonNullable<ReturnType<typeof tryCreateBrowserSupabaseClient>>["channel"]
  > | null>(null);
  const pulseRef = useRef<FocusPulse | null>(null);
  const pulseAtRef = useRef<string | null>(null);

  const payload = useMemo<FocusPresencePayload>(
    () => ({
      presenceKey: params.presenceKey,
      displayName: params.displayName,
      isGuest: params.isGuest,
      isPro: params.isPro,
      activity: params.activity,
      pulse: pulseRef.current,
      pulseAt: pulseAtRef.current,
      onlineAt: new Date().toISOString(),
    }),
    [
      params.activity,
      params.displayName,
      params.isGuest,
      params.isPro,
      params.presenceKey,
    ],
  );

  useEffect(() => {
    setPeers([]);
    setConnected(false);
    if (params.enabled === false) { setRealtimeAvailable(false); return; }
    const supabase = tryCreateBrowserSupabaseClient();
    if (!supabase) {
      setRealtimeAvailable(false);
      return;
    }

    setRealtimeAvailable(true);
    const channel = supabase.channel(focusChannelName(params.roomId), {
      config: {
        presence: { key: params.presenceKey },
      },
    });
    channelRef.current = channel;

    const syncPeers = () => {
      setPeers(flattenPresence(channel.presenceState() as PresenceState));
    };

    channel
      .on("presence", { event: "sync" }, syncPeers)
      .on("presence", { event: "join" }, syncPeers)
      .on("presence", { event: "leave" }, syncPeers)
      .on("broadcast", { event: "status-pulse" }, ({ payload: incoming }) => {
        const pulse = incoming as FocusPulseBroadcast;
        if (!pulse?.presenceKey || !pulse.pulse) return;
        setRecentPulse(pulse);
        setPeers((current) =>
          current.map((peer) =>
            peer.presenceKey === pulse.presenceKey
              ? { ...peer, pulse: pulse.pulse, pulseAt: pulse.at }
              : peer,
          ),
        );
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setConnected(true);
          if (params.participating !== false) await channel.track({
            ...payload,
            pulse: pulseRef.current,
            pulseAt: pulseAtRef.current,
            onlineAt: new Date().toISOString(),
          });
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setConnected(false);
          setPeers([]);
        }
      });

    return () => {
      setConnected(false);
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
    // Rejoin when the room or identity changes. Activity/pulse updates use track() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.roomId, params.presenceKey, params.displayName, params.isGuest, params.isPro, params.enabled, params.participating]);

  useEffect(() => {
    const channel = channelRef.current;
    if (!channel || !connected || params.participating === false) return;
    void channel.track({
      ...payload,
      pulse: pulseRef.current,
      pulseAt: pulseAtRef.current,
    });
  }, [connected, payload, params.participating]);

  const sendPulse = useCallback(
    async (pulse: FocusPulse) => {
      if (params.participating === false) return;
      const at = new Date().toISOString();
      pulseRef.current = pulse;
      pulseAtRef.current = at;
      const channel = channelRef.current;
      if (!channel) {
        setPeers((current) =>
          current.map((peer) =>
            peer.presenceKey === params.presenceKey
              ? { ...peer, pulse, pulseAt: at }
              : peer,
          ),
        );
        return;
      }
      await channel.track({
        ...payload,
        pulse,
        pulseAt: at,
      });
      await channel.send({
        type: "broadcast",
        event: "status-pulse",
        payload: {
          presenceKey: params.presenceKey,
          displayName: params.displayName,
          pulse,
          at,
        } satisfies FocusPulseBroadcast,
      });
    },
    [params.displayName, params.presenceKey, params.participating, payload],
  );

  const confirmedPeers = connected ? Array.from(new Map(peers.map(peer=>[peer.presenceKey,peer])).values()) : [];
  return {
    peers: confirmedPeers,
    connected,
    realtimeAvailable,
    recentPulse,
    sendPulse,
    liveCount: confirmedPeers.length,
  };
}
