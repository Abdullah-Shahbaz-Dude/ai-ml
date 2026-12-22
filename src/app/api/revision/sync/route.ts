import { NextRequest, NextResponse } from "next/server";
import { getRevisionAccess } from "@/lib/revision/access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/env";
import type { CardReviewState, RevisionDeck } from "@/lib/revision/types";

export const runtime = "nodejs";

function missingRelation(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    /revision_decks|revision_card_reviews|schema cache/i.test(error.message || "")
  );
}

export async function GET() {
  const access = await getRevisionAccess();
  if (!access.signedIn || !access.userId) {
    return NextResponse.json({ error: "Sign in to sync revision decks." }, { status: 401 });
  }
  if (!access.isPro) {
    return NextResponse.json(
      {
        error: "Cross-device spaced-repetition sync is part of AI Tutor Pro.",
        upgradeUrl: "/pricing",
        code: "PRO_REQUIRED",
      },
      { status: 402 },
    );
  }
  if (!hasSupabasePublicConfig()) {
    return NextResponse.json({ synced: false, reason: "supabase_unconfigured", decks: [], reviews: {} });
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data: deckRows, error: deckError } = await supabase
      .from("revision_decks")
      .select("id, payload, updated_at")
      .eq("user_id", access.userId)
      .order("updated_at", { ascending: false });

    if (deckError) {
      if (missingRelation(deckError)) {
        return NextResponse.json({
          synced: false,
          reason: "migration_pending",
          decks: [],
          reviews: {},
        });
      }
      throw deckError;
    }

    const { data: reviewRows, error: reviewError } = await supabase
      .from("revision_card_reviews")
      .select("card_id, payload, updated_at")
      .eq("user_id", access.userId);

    if (reviewError) {
      if (missingRelation(reviewError)) {
        return NextResponse.json({
          synced: false,
          reason: "migration_pending",
          decks: [],
          reviews: {},
        });
      }
      throw reviewError;
    }

    const decks = (deckRows ?? [])
      .map((row) => row.payload as RevisionDeck)
      .filter((deck) => deck && typeof deck.id === "string");
    const reviews: Record<string, CardReviewState> = {};
    for (const row of reviewRows ?? []) {
      const payload = row.payload as CardReviewState;
      if (payload?.cardId) reviews[payload.cardId] = payload;
    }

    return NextResponse.json({ synced: true, decks, reviews });
  } catch (error) {
    console.error("Revision sync GET failed", error);
    return NextResponse.json({
      synced: false,
      reason: "unavailable",
      decks: [],
      reviews: {},
    });
  }
}

export async function PUT(req: NextRequest) {
  const access = await getRevisionAccess();
  if (!access.signedIn || !access.userId) {
    return NextResponse.json({ error: "Sign in to sync revision decks." }, { status: 401 });
  }
  if (!access.isPro) {
    return NextResponse.json(
      {
        error: "Cross-device spaced-repetition sync is part of AI Tutor Pro.",
        upgradeUrl: "/pricing",
        code: "PRO_REQUIRED",
      },
      { status: 402 },
    );
  }
  if (!hasSupabasePublicConfig()) {
    return NextResponse.json({ synced: false, reason: "supabase_unconfigured" });
  }

  try {
    const body = await req.json();
    const decks = Array.isArray(body?.decks) ? (body.decks as RevisionDeck[]).slice(0, 80) : [];
    const reviews =
      body?.reviews && typeof body.reviews === "object"
        ? (body.reviews as Record<string, CardReviewState>)
        : {};

    const supabase = await createServerSupabaseClient();
    const now = new Date().toISOString();

    if (decks.length > 0) {
      const { error } = await supabase.from("revision_decks").upsert(
        decks.map((deck) => ({
          id: deck.id,
          user_id: access.userId,
          title: deck.title.slice(0, 180),
          source_kind: deck.sourceKind,
          payload: deck,
          updated_at: deck.updatedAt || now,
        })),
        { onConflict: "user_id,id" },
      );
      if (error) {
        if (missingRelation(error)) {
          return NextResponse.json({ synced: false, reason: "migration_pending" });
        }
        throw error;
      }
    }

    const reviewRows = Object.values(reviews)
      .filter((review) => review?.cardId && review?.deckId)
      .slice(0, 2000)
      .map((review) => ({
        user_id: access.userId,
        deck_id: review.deckId,
        card_id: review.cardId,
        payload: review,
        due_at: review.dueAt,
        updated_at: review.updatedAt || now,
      }));

    if (reviewRows.length > 0) {
      const { error } = await supabase.from("revision_card_reviews").upsert(reviewRows, {
        onConflict: "user_id,card_id",
      });
      if (error) {
        if (missingRelation(error)) {
          return NextResponse.json({ synced: false, reason: "migration_pending" });
        }
        throw error;
      }
    }

    return NextResponse.json({ synced: true });
  } catch (error) {
    console.error("Revision sync PUT failed", error);
    return NextResponse.json({ synced: false, reason: "unavailable" });
  }
}
