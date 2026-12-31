/**
 * Group-room identity is a short display name, never an email address or a
 * fallback login identifier. An opaque room-specific member ID distinguishes
 * people whose names cannot be safely displayed.
 */
export function privateGroupDisplayName(name: string, email: string | null): string {
  const candidate = name.normalize("NFKC").trim();
  const login = email?.normalize("NFKC").split("@")[0]?.trim().toLowerCase() ?? "";
  if (!candidate || candidate.includes("@") || candidate.toLowerCase() === login) return "Learner";
  const firstName = candidate.split(/\s+/u)[0];
  if (!firstName || firstName.toLowerCase() === login ||
      !/^[\p{L}\p{M}][\p{L}\p{M}'’\-]{0,31}$/u.test(firstName)) return "Learner";
  return firstName;
}
