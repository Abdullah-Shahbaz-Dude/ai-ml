export type DashboardRole = "student" | "parent" | "teacher";

export const ROLE_OPTIONS = [
  { id: "student", label: "Student", hint: "Study tools, goals and progress", icon: "school" },
  { id: "parent", label: "Parent", hint: "Read-only weekly reports from your child", icon: "family_restroom" },
  { id: "teacher", label: "Teacher", hint: "Class roster and assignment planning", icon: "co_present" },
] as const;

export function isDashboardRole(value: unknown): value is DashboardRole {
  return value === "student" || value === "parent" || value === "teacher";
}

export function safeDashboardRedirect(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) {
    return "/dashboard";
  }
  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    return url.origin === base && !url.pathname.startsWith("//") ? url.pathname + url.search + url.hash : "/dashboard";
  } catch {
    return "/dashboard";
  }
}
