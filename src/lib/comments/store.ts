import "server-only";

import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/env";

export type PublicComment = {
  id: string;
  pageSlug: string;
  pageTitle: string;
  authorName: string;
  content: string;
  createdAt: string;
};

function mapRow(row: {
  id: string;
  page_slug: string;
  page_title: string;
  author_name: string;
  content: string;
  created_at: string;
}): PublicComment {
  return {
    id: row.id,
    pageSlug: row.page_slug,
    pageTitle: row.page_title,
    authorName: row.author_name,
    content: row.content,
    createdAt: row.created_at,
  };
}

export async function listComments(pageSlug?: string | null): Promise<PublicComment[]> {
  if (!hasSupabaseAdminConfig()) {
    throw new Error("Comments database is not configured.");
  }

  const admin = createAdminSupabaseClient();
  let query = admin
    .from("comments")
    .select("id, page_slug, page_title, author_name, content, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (pageSlug) {
    query = query.eq("page_slug", pageSlug);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function insertComment(input: {
  pageSlug: string;
  pageTitle: string;
  authorName: string;
  authorEmail?: string;
  userId?: string | null;
  content: string;
}): Promise<PublicComment> {
  if (!hasSupabaseAdminConfig()) {
    throw new Error("Comments database is not configured.");
  }

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from("comments")
    .insert({
      page_slug: input.pageSlug,
      page_title: input.pageTitle,
      author_name: input.authorName,
      author_email: input.authorEmail ?? null,
      user_id: input.userId ?? null,
      content: input.content,
    })
    .select("id, page_slug, page_title, author_name, content, created_at")
    .single();

  if (error || !data) throw error ?? new Error("Failed to insert comment.");
  return mapRow(data);
}
