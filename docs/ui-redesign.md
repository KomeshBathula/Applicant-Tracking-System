# Prism Current — ATS frontend redesign

## Concept

A recruitment workspace organized around the next useful action. Midnight-blue
canvas, violet actions, cyan wayfinding, and a small rose ambient accent form a
custom palette. Frosted navigation and dialog surfaces sit above quiet, mostly
opaque reading surfaces. No external website or template is used as a reference.

Candidate: discovery and application progress. Recruiter: job review and interview
agenda. Company admin: team access and screening configuration. Super admin:
account directory and company administration. Shared components connect these
workflows without giving every overview an identical arrangement.

## Audit

- React/Vite frontend; three dashboard modules, company admin shares recruiter.
- `index.css` contains duplicate theme blocks and accumulated sidebar overrides.
- Many forms and tables already use reusable classes; role pages also contain
  substantial inline layout CSS and several hard-coded colors.
- Home, registration and two active admin login routes have inconsistent layouts.
  Legacy login/landing components are not routed by App.
- Modal styling and keyboard handling differ across pages. Transforms on page
  ancestors must not displace fixed dialogs.
- Backend data and existing API contracts must remain unchanged. Super-admin
  profile updates are not authorized by the current backend; keep read-only.
- Baseline: clean local `main` at `6dc1227`. Latest request explicitly requires
  working on the current branch. No push, PR, remote write, amend or reset.

## Tokens and component plan

- One theme definition per mode: canvas, reading surface, translucent glass,
  input, border, text, primary action, navigation accent and semantic states.
- Native system sans-serif typography; 4/8/12/16/24/32 spacing scale.
- Reuse existing form, button, table, profile and job components.
- Shared page heading, empty state and accessible portal dialog where useful.
- Desktop collapse and mobile navigation must preserve visible controls and
  centered avatars. Use opacity-only route transitions and 150–250ms motion.
- Solid backgrounds are the default; backdrop blur is progressive enhancement.

## Local commit phases

1. Audit/design plan (this document).
2. Theme tokens, typography and ambient canvas.
3. Navigation and shared controls/dialogs.
4. Candidate overview, applications, jobs, interviews and resume/profile.
5. Recruiter overview and job/candidate/interview workflow presentation.
6. Company team management and AI configuration.
7. Super-admin account directory and company-admin creation.
8. Public home, sign-in and registration.
9. Responsive layout, keyboard and reduced-motion checks.
10. Cleanup and final verification/results.

## Validation strategy

Run build and configured lint for each code phase, inspect the diff, then commit
only relevant files locally. No generated assets or credentials are committed.
Use browser fixtures only for isolated UI verification, clearly distinguished
from live backend workflows; never ship mock records into the application.
Check both themes, compact/expanded navigation, 390/768/1440px viewports,
dialog focus/Escape/scrolling, validation feedback, and route access. Backend
logic stays unchanged; frontend browser checks cannot establish backend success.

## Baseline checks

- `npm ci`: completed; reports one existing high-severity dependency advisory.
- `npm run build`: passed.
- `npm run lint`: completed with 19 existing warnings, no errors.
- No configured automated frontend test suite at baseline.

## Final implementation notes

- Prism Current is applied across candidate, recruiter, company-admin, super-admin,
  sign-in, registration, and access-denied views. Company admins keep the recruiter
  workspace with its distinct team-first overview. Platform administration has an
  account-directory overview. Super-admin profile updates remain unavailable because
  the current profile endpoint does not authorize that role.
- Shared glass surfaces are limited to entry panels, navigation, summaries and
  dialogs. Reading panels, forms and tables remain opaque. Both themes use the same
  token roles. The sidebar state persists within the current tab; its control lives
  in the top bar so the collapsed rail can center its logo and avatar.
- Candidate application progress, interviews, jobs, resume upload, profile updates,
  recruiter review, notes, scheduling, screening, company access and platform account
  management retain existing endpoints and handlers. Browser fixtures are isolated
  from real backend data and were not added to the application.
- Resumes retain their existing format/size checks. Duplicate job and recruiter
  submissions are guarded in the UI. Destructive posting/account actions use
  confirmation dialogs. Dialogs portal outside route transforms, support Escape,
  focus trapping/restoration and background scroll lock.
- Responsive review covered 138 route/theme/viewport combinations at 1440, 768 and
  390px. No horizontal document overflow or page errors were observed. Targeted
  interaction checks passed for sidebar expand/collapse, dialog focus and Escape,
  delete cancellation, team-access confirmation cancellation, sign-in validation,
  theme toggle and the super-admin profile route. These used isolated API fixtures;
  they do not verify live backend records or write operations.
- Contrast sampling covered 58 text/status and surface pairs in both themes; the
  smallest measured ratio was 4.78:1. Reduced-motion support is preserved and route
  motion uses opacity only.
- Final `npm run build`: passed. Final `npm run lint`: passed with no warnings.
- Baseline `npm ci` succeeded. Its `npm audit` reported a high-severity Axios
  advisory with an available update; Axios was not changed as part of this UI work.
- No backend or schema files were changed. All redesign commits are local on `main`.
  Do not push, create a pull request, merge, or otherwise write to GitHub.

## Phase commit messages

1. `docs: plan Prism Current redesign and validation phases`
2. `style: establish Prism Current theme tokens and ambient canvas`
3. `refactor: rebuild shared navigation controls and accessible glass dialogs`
4. `style: redesign candidate progress discovery and interview workspace`
5. `style: redesign recruiter worklist and application review dialogs`
6. `style: redesign company team workspace and screening settings`
7. `style: redesign platform directory and account administration`
8. `style: unify public authentication and registration experience`
9. `style: refine responsive resume upload control`
10. `refactor: finalize frontend theme and interaction cleanup`
