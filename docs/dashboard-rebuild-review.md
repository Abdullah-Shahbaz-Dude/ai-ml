# Dashboard rebuild review

## Scope

- Fresh branch from main (`7bdc4a5`), no deployment or production data change.
- Public header: Dashboard, STEM Academy, AI & ML, Pricing, a short More menu; global search and account actions retained.
- Dark/teal responsive dashboard with student sidebar, tools, goals, streak, genuine device activity and accuracy trends, and weak-topic evidence.
- Guest sees a labeled example student dashboard and sign-up CTA. URL and localStorage cannot select a different role.
- Student, parent and teacher roles are selected once, persisted in the database and never switchable from the header/dashboard. Email signup specifies role; OAuth and existing role-less accounts select it on first authenticated visit.
- Parent workspace loads the existing read-only report via an explicitly shared bearer link; it does not assume the browser's student data is the child's.
- Teacher workspace retains classroom roster and assignment functionality; teacher data is scoped by account ID in this browser. Sample data is labeled. It is not cloud-synchronized and cannot be used to assign a real sample class.
- Flashcards remain an existing preview rather than a newly implemented tool. Existing lesson routes and subscriptions are unchanged.

## Database dependency — review before production

`supabase/migrations/20261228120000_dashboard_account_roles.sql` is a new, independent migration for permanent roles. It has not been applied to production. It creates a protected account-role table, a self-only SELECT policy, an atomic first-choice RPC, and a trigger for email signup. The primary key plus insert-on-conflict prevents simultaneous requests from overwriting a chosen role. Clients cannot update or delete the role directly. It does **not** modify the pre-existing learning_track column, billing, teacher/parent data or any other schema.

Deploy in this order only after owner review: apply migration in a disposable/staging Supabase project, test email-confirmation and Google/GitHub OAuth with test accounts, then separately approve applying migration to the intended production project before deploying the frontend. Without the migration, a signed-in dashboard displays a temporary-unavailability message rather than treating users as a different role. Existing accounts with no role get a one-time picker; previous browser-based role choices are deliberately not imported as identity.

Role selection describes a workspace persona, not a signed-off teacher credential or a grant of access to unrelated students' records. Real cross-device classroom rosters, parent-child account linking, and account-level student activity sync are separate backend work. Existing student progress continues to be device-local and clearly labeled.

## Verification

- TypeScript and changed-file ESLint.
- A disposable PGlite database using a minimal simulated Supabase auth schema: email signup role, Google role onboarding, immutable first role, user isolation, unsafe direct mutation, invalid role, and anonymous denial.
- Local browser smoke tests: genuine logged-out session endpoint; guest preview desktop/mobile and URL spoofing; mock signed-in role picker, student refresh/name, parent missing/invalid/valid share report, teacher creation/roster/reload/assignment/account isolation, missing role backend handling and signup options.
- The browser's signed-in API responses are fixtures, not live credentials. Real OAuth/email login and staging Supabase integration remain required before production.
- Main's existing package lock prevented npm ci due to missing platform-specific optional entries; installed dependencies without editing the lock. Google web fonts are not reachable in this test environment, so dev used fallback fonts. Full production build could not complete here: tsx CLI IPC is sandbox-blocked; running the manifest generator directly succeeded, but Next build failed while fetching four existing Google fonts from src/app/layout.tsx. No production build pass is claimed.

Reproduce isolated test harness (no production Supabase access; no app dependencies added):

```sh
npm install --prefix /tmp/toi-dashboard-deps --no-audit --no-fund @electric-sql/pglite playwright-core
export TOI_TEST_PACKAGE_JSON=/tmp/toi-dashboard-deps/package.json
node scripts/dashboard-tests/role-migration.mjs
# Start a local preview on port 3010 without real Supabase credentials:
npm run dev -- --hostname 127.0.0.1 --port 3010
# In another terminal, use an installed Chrome/Chromium executable:
CHROME_EXECUTABLE=/path/to/chromium node scripts/dashboard-tests/ui.mjs
```

Do not merge or deploy until the reviewed role migration and staging auth verification are complete.
