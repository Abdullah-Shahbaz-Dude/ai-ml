export type DashboardRole = "student" | "parent" | "teacher";

export const DASHBOARD_ROLE_KEY = "toi_dashboard_role";

export const ROLE_OPTIONS: Array<{
  id: DashboardRole;
  label: string;
  hint: string;
}> = [
  { id: "student", label: "Student", hint: "Study launchpad" },
  { id: "parent", label: "Parent", hint: "Read-only weekly card" },
  { id: "teacher", label: "Teacher", hint: "Class hub" },
];

export function isDashboardRole(value: string | null | undefined): value is DashboardRole {
  return value === "student" || value === "parent" || value === "teacher";
}

export function readDashboardRole(): DashboardRole {
  if (typeof window === "undefined") return "student";
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("role");
    if (isDashboardRole(fromUrl)) return fromUrl;
    const stored = localStorage.getItem(DASHBOARD_ROLE_KEY);
    return isDashboardRole(stored) ? stored : "student";
  } catch {
    return "student";
  }
}

export function writeDashboardRole(role: DashboardRole) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DASHBOARD_ROLE_KEY, role);
    const url = new URL(window.location.href);
    url.searchParams.set("role", role);
    window.history.replaceState({}, "", url.toString());
  } catch {
    // Ignore storage or history failures.
  }
}
