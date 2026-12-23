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
