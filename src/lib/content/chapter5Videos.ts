/**
 * Chapter 5 video catalogue. Add a verified YouTube video ID against a stable
 * recording key when it is published. Empty entries are shown as Coming soon.
 *
 * Keys: theory:<section-slug>:<heading-slug>, example:<number>,
 * exercise-5-1:q<number>, exercise-5-2:q<number>,
 * and append :part:<part-label> for separately recorded subparts.
 */
export const CHAPTER5_VIDEO_IDS: Readonly<Record<string, string>> = {};

export function chapter5VideoId(key: string): string | undefined {
  const id = CHAPTER5_VIDEO_IDS[key];
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : undefined;
}
