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
  return value && /^\/(?![\/\\])/.test(value) && !value.includes("\\") ? value : "/dashboard";
}
