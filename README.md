<div align="center">

<img src="src/assets/brand/menjadi-tangguh-logo-web.png" alt="Menjadi Tangguh" width="320">

### A safe space to grow, share, and support one another.

A women-focused community and empowerment platform, built as a frontend-only product prototype with React, TypeScript, and Vite.

[**Live demo**](https://menjadi-tangguh.onrender.com) · [**Repository**](https://github.com/93kryptonian/Menjadi-tangguh) · [Architecture](#system-architecture) · [Known limitations](#known-limitations)

![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Electron](https://img.shields.io/badge/Electron-macOS_prototype-47848F?logo=electron&logoColor=white)
![Render](https://img.shields.io/badge/Deployed_on-Render_Static_Site-46E3B7?logo=render&logoColor=black)

<img src="media/landing-page.png" alt="Menjadi Tangguh landing page" width="880">

</div>

> **Prototype status.** Menjadi Tangguh is a product prototype, not a production service. It has no backend: all data lives in each visitor's own browser. Authentication, chat, and video consultation are **simulations**. They are labelled as such in the product and in this document. See [Known limitations](#known-limitations).

---

## Contents

1. [Product overview](#product-overview)
2. [Product demo](#product-demo)
3. [Core features](#core-features)
4. [Technology stack](#technology-stack)
5. [System architecture](#system-architecture)
6. [User journey](#user-journey)
7. [Project structure](#project-structure)
8. [Local development](#local-development)
9. [Environment configuration](#environment-configuration)
10. [Testing and quality assurance](#testing-and-quality-assurance)
11. [Deployment](#deployment)
12. [Engineering decisions and trade-offs](#engineering-decisions-and-trade-offs)
13. [Known limitations](#known-limitations)
14. [Future roadmap](#future-roadmap)
15. [Project ownership](#project-ownership)

---

## Product overview

**The problem.** Many women look for information and a place to talk about mental wellbeing, relationships, parenting, careers, and personal growth, but those topics are often scattered across general-purpose social media and forums. These tend to lack a calm tone, clear community norms, or any emphasis on privacy.

**The proposition.** Menjadi Tangguh ("Becoming Resilient") combines three things in one product with a consistent, warm identity:

1. **Educational articles** written for women, grouped by topic.
2. **A Q&A-style community forum** with ranked *Hot Threads* and simple, visible community guidelines.
3. **A member space** that gathers recommended discussions, saved threads, and quick access to supportive conversation features.

**Target audience.** Indonesian-speaking women who want reliable information and peer support. The product interface is therefore in Indonesian; this README is in English for a wider technical audience.

**What this repository is.** An end-to-end front-end product case study: brand and UX implementation, a typed client-side data layer, a ranking algorithm, content moderation rules, data portability, static deployment, and a packaged desktop prototype. It does **not** claim real users, measured impact, or clinical value. All articles, threads, and members are fictional sample content.

---

## Product demo

All media below were captured from the deployed application at `menjadi-tangguh.onrender.com` (see [How the media was produced](#how-the-media-was-produced)). The interface is in Indonesian.

### Member journey

Dashboard → feedback invitation → community forum → thread detail → upvote.

<p align="center"><img src="media/member-journey.gif" alt="Animated walkthrough of the member dashboard, community forum, and a thread with an upvote" width="860"></p>

### Landing page, community, and articles

<table>
  <tr>
    <td width="50%"><img src="media/community-forum.png" alt="Community forum with sort tabs, category filter, and Hot Threads panel"><br><sub><b>Community forum.</b> Search, sort (Newest, Popular, Most Answered, Hot Threads), category filter, and the Hot Threads panel.</sub></td>
    <td width="50%"><img src="media/article-experience.png" alt="Article detail page"><br><sub><b>Article experience.</b> Category, author, reading time, generated cover art, and structured long-form content.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="media/thread-detail.png" alt="Forum thread with answers and voting"><br><sub><b>Thread detail.</b> Upvote, save, report, and answers with their own voting. Community guidelines stay visible beside the thread.</sub></td>
    <td width="50%"><img src="media/member-dashboard.png" alt="Member dashboard"><br><sub><b>Member dashboard.</b> Greeting, personal stats, recommended discussions based on followed topics, and sidebar navigation.</sub></td>
  </tr>
</table>

### Feedback invitation

On the member dashboard, a card invites testers to complete a short survey hosted on Google Forms. The card only renders when a valid public form URL is configured at build time (see [Environment configuration](#environment-configuration)).

<p align="center"><img src="media/feedback-card.png" alt="Feedback invitation card on the dashboard" width="760"></p>

### Simulated consultation chat

The chat is a **local, rule-based simulation** (keyword matching, no AI model and no counsellor). The interface states this above the conversation, together with a crisis-support notice.

<p align="center"><img src="media/simulated-chat.gif" alt="Animated example of the simulated chat: a message is typed, sent, and answered by the local response engine" width="760"></p>

<table>
  <tr>
    <td width="68%"><img src="media/consultation-chat-simulation.png" alt="Simulated chat screen with the simulation disclaimer"></td>
    <td width="32%" align="center"><img src="media/landing-mobile.png" alt="Landing page on a mobile viewport" width="230"><br><sub><b>Responsive layout</b> (390 px wide viewport).</sub></td>
  </tr>
</table>

#### How the media was produced

- Captured on 13 December 2026 with Playwright driving Google Chrome against the production URL, using a fresh browser profile with default seed data. No stock images, mock-ups, or edited UI are used.
- Screenshots: 1440 × 900 viewport (mobile: 390 × 844 at 2× device scale). The sign-in step was performed off-camera, and no credentials appear in any capture.
- GIFs were assembled from real browser screenshots taken after each scripted interaction (scroll, click, typing), then reduced to 960 px wide with a shared colour palette to keep them small (`member-journey.gif` ≈ 1.0 MB, `simulated-chat.gif` ≈ 70 KB).
- The sample content shown (articles, threads, members, counters) is the fictional seed data bundled with the app.

---

## Core features

Features are separated by how they actually work today.

### Implemented and functional (client-side)

| Area | What it does |
|---|---|
| **Public site** | Landing page; article list and detail (8 sample articles in 8 categories); read-only community browsing without an account; About, Community Guidelines, Privacy, and Disclaimer pages; custom 404. |
| **Community forum** | 10 categories and 14 seeded threads with answers. Create threads; write, edit, and delete your own answers; upvote or downvote threads and answers; bookmark threads; follow topics; search; filter by category; sort by Newest, Most Popular, Most Answered, or Hot. |
| **Hot Threads ranking** | A single function used by the landing page, dashboard, and forum: `hotScore = (upvotes×2 + answers×4 + √views) ÷ (hoursSinceLastActivity/12 + 2)^1.25` ([`src/utils/ranking.ts`](src/utils/ranking.ts)). |
| **Content moderation (rule-based)** | New posts are checked in the browser for profanity and for patterns resembling phone numbers, email addresses, or 16-digit national ID numbers, and are rejected with an explanation ([`src/utils/moderation.ts`](src/utils/moderation.ts)). This is a demonstration of the interaction, not a substitute for real moderation. |
| **Member area** | Protected `/app` routes: dashboard, articles, community, chat, video, and profile. Edit profile; manage followed topics and saved threads. |
| **Data portability** | Export and import of all app data as a validated file ([`src/services/backupService.ts`](src/services/backupService.ts)): size and schema checks, checksum, explicit confirmation, an automatic safety snapshot, and rollback if a write fails. The session is never exported. |
| **Feedback integration** | Dashboard card linking to a public Google Form in a new tab. Hidden unless the build is configured with a valid form URL. |
| **Accessibility basics** | Skip-to-content links, labelled controls, and `aria-pressed` states on toggles. Not independently audited. |
| **Desktop prototype (macOS)** | The same web build packaged with Electron for Apple Silicon. See [Desktop prototype](#desktop-prototype-macos). |

### Simulated or demonstration-only

| Area | Reality |
|---|---|
| **Authentication** | Client-side demo. Accounts are stored in LocalStorage and passwords are hashed with a pure-JavaScript SHA-256 and a fixed salt, which is explicitly demo-only. The "Google" and "Apple" sign-in buttons are visual placeholders; there is no OAuth. |
| **Consultation chat** | Replies come from a local keyword-matching engine ([`src/services/chatEngine.ts`](src/services/chatEngine.ts)). It is not an AI model, not a counsellor, and the UI says so. A crisis-support notice is always shown. |
| **Video consultation** | Interface simulation only: no WebRTC, camera, or microphone. Counsellor profiles are illustrative. A disclaimer is shown on the page. |
| **Reporting and moderation queue** | Reports are saved locally; nobody receives them. |
| **Social sign-in, notifications, appointments** | Not implemented. |

> The emergency-service numbers shown in the app must be re-verified before any real-world launch.

---

## Technology stack

Only technologies that are present in `package.json` or the repository configuration are listed.

| Technology | Role | Why it is used |
|---|---|---|
| **React 19** | UI library | Component model suited to a content-heavy product with shared layouts and reusable building blocks. |
| **TypeScript (strict)** | Language | The domain model (users, threads, answers, votes, conversations) is shared across the data and UI layers. Strict mode catches contract drift early. `noUnusedLocals` and `noUnusedParameters` are on. |
| **Vite** | Dev server and bundler | Fast feedback loop and a static `dist/` output that suits static hosting and Electron packaging alike. |
| **Tailwind CSS 4** (`@tailwindcss/vite`) | Styling | Utility-first styling with a small set of shared component classes, keeping the brand palette (coral, blush, mist) consistent. |
| **React Router 7** | Routing | Nested layouts (public shell versus member shell), a route guard for `/app`, and parameterised routes for articles and threads. |
| **React Hook Form + Zod** | Forms and validation | Typed form validation for login, registration, threads, and profile. Zod also validates imported backup files. |
| **Lucide React** | Icons | Consistent, tree-shakeable icon set. |
| **LocalStorage** | Persistence | Zero-infrastructure persistence for a prototype. Access is centralised behind one service (see [Engineering decisions](#engineering-decisions-and-trade-offs)). |
| **Electron + electron-builder** | Desktop packaging | Wraps the same build as a macOS (arm64) app to test an installable experience without a second codebase. |
| **Playwright (`playwright-core`)** | Desktop E2E tests | Drives the packaged Electron app in the E2E scripts. |
| **Render Static Site** | Hosting | Static hosting with Git-based deploys, SPA rewrites, and response headers defined in `render.yaml`. |
| **Google Forms** | Feedback collection | No custom backend needed to collect structured tester feedback. |

All packages are declared under `devDependencies`, since Vite compiles them into the static bundle at build time and nothing runs on a server.

---

## System architecture

This diagram shows what **exists today**. Solid lines are implemented. The dashed area at the bottom is a planned extension point only. No backend, API, or database exists.

```mermaid
flowchart TB
    subgraph Hosting["Delivery"]
        RENDER["Render Static Site<br/>serves dist/ and rewrites /* to index.html"]
        DESK["Electron desktop prototype (macOS arm64)<br/>loads the same dist/ via app://menjadi-tangguh"]
    end

    subgraph Browser["Browser or Electron renderer: React 19 single-page app"]
        ROUTER["React Router<br/>public routes / auth routes / protected /app routes"]
        UI["Pages and components<br/>Tailwind CSS, React Hook Form + Zod"]
        CTX["Contexts<br/>AuthContext, UIContext (toasts and confirmations)"]
        SVC["Service layer<br/>auth, forum, article, consultation, profile, backup, seed"]
        UTIL["Pure utilities<br/>Hot ranking, moderation rules, rule-based chat engine"]
        STORE["storageService<br/>single access point, versioned keys menjaditangguh:v1:*"]
        LS[("LocalStorage<br/>per browser / per app profile")]
    end

    SEED["Bundled seed data<br/>articles and forum samples"]
    GFORM["Google Form<br/>public form URL, opened in a new tab"]

    RENDER -->|static files| ROUTER
    DESK -->|same build| ROUTER
    ROUTER --> UI
    UI --> CTX
    UI --> SVC
    CTX --> SVC
    SVC --> UTIL
    SVC --> STORE
    STORE --> LS
    SEED -->|first run only| SVC
    UI -.->|"link only, no data sent by the app"| GFORM

    subgraph Future["Not implemented: planned extension point"]
        API["API + database<br/>would replace storageService"]
    end
    STORE -.->|future| API
```

**Key architectural points**

- **Layered client:** pages and components never touch `localStorage` directly. They call services, and services call `storageService`. Replacing that single module with API calls is the intended migration path to a real backend.
- **Versioned storage keys:** every key is prefixed `menjaditangguh:v1:`, so a future schema change can be migrated deliberately.
- **Seed on first run:** `ensureSeeded()` populates sample members, articles, and threads once.
- **Feedback is link-only:** the dashboard card opens the public Google Form in a new tab. The app neither reads nor writes responses.
- **Desktop uses the same build:** `electron/main.cjs` serves `dist/` through a custom `app://` protocol (so `BrowserRouter` works), with context isolation, sandboxing, a strict Content-Security-Policy, denied permission requests, and external links opened in the system browser.

---

## User journey

```mermaid
flowchart LR
    A["Visitor lands on /"] --> B{"What next?"}
    B -->|Read| C["Browse articles"]
    B -->|Explore| D["Browse community<br/>(no account needed)"]
    C --> E["Register or sign in"]
    D --> E
    E --> F["Member dashboard<br/>recommended discussions, Hot Threads,<br/>selected articles"]
    F --> G["Participate<br/>create thread, answer, vote, bookmark, follow topics"]
    F --> H["Try simulated chat or video"]
    F --> I["Share feedback<br/>(Google Form, new tab)"]
    F --> J["Profile<br/>edit, export or import data, reset demo data"]
```

1. A visitor reads the landing page, sample articles, and public community threads without signing up.
2. Actions that need identity (posting, voting, saving, reporting) prompt for sign-in or registration.
3. A member lands on a dashboard personalised by followed topics, with Hot Threads and curated articles.
4. From there a member can take part in discussions, try the simulated chat and video experiences, leave feedback, and manage or export their local data.

---

## Project structure

```text
.
├── src/
│   ├── App.tsx                  # Route table (public, auth, protected /app)
│   ├── main.tsx                 # Entry point, providers, first-run seeding
│   ├── config.ts                # Validates VITE_FEEDBACK_FORM_URL (public form URLs only)
│   ├── assets/brand/            # Official logo (original and trimmed web version)
│   ├── components/
│   │   ├── layout/              # PublicLayout, MemberLayout, ProtectedRoute, ScrollToTop
│   │   ├── articles/            # ArticleCard
│   │   ├── community/           # ThreadCard, Guidelines, ReportDialog
│   │   └── common/              # Logo, Avatar, CoverArt, FeedbackCard, DataTransferCard, states
│   ├── contexts/                # AuthContext, UIContext
│   ├── data/                    # Sample articles and forum seed
│   ├── hooks/                   # Data subscription and simulated-loading hooks
│   ├── pages/
│   │   ├── public/              # Landing and static pages
│   │   ├── auth/                # Login and registration
│   │   ├── member/              # Dashboard, new thread, chat, video, profile
│   │   └── shared/              # Articles, community, thread detail (public and member)
│   ├── services/                # storage, auth, forum, article, consultation,
│   │                            # chat engine, profile, backup, seed
│   ├── types/                   # Shared domain types
│   └── utils/                   # ranking, moderation, hashing, formatting
├── electron/main.cjs            # Electron main process (app:// protocol, CSP, hardening)
├── electron-builder.config.cjs  # macOS arm64 packaging configuration
├── scripts/                     # Desktop E2E tests, release preflight/verify, icon and logo tooling
├── build/                       # macOS app icon resources and entitlements
├── public/                      # Favicon
├── media/                       # README screenshots and GIFs
├── render.yaml                  # Render Static Site blueprint
├── vite.config.ts               # Vite config and form-URL safety check
├── DESKTOP.md                   # Desktop packaging, signing, and migration notes (Indonesian)
└── .env.example                 # Safe template for build-time configuration
```

---

## Local development

**Prerequisites:** Node.js and npm. Render builds with Node 22 (`NODE_VERSION` in `render.yaml`), so Node 22 is the safest local choice.

```bash
git clone https://github.com/93kryptonian/Menjadi-tangguh.git
cd Menjadi-tangguh

npm ci                # or: npm install
npm run dev           # development server at http://localhost:5173
```

| Command | Purpose |
|---|---|
| `npm run dev` | Vite development server (port 5173). |
| `npm run typecheck` | Strict TypeScript check without emitting files (`tsc -b --noEmit`). |
| `npm run build` | Type-check, then produce the production bundle in `dist/`. |
| `npm run preview` | Serve the production build locally (Vite default port 4173). |
| `npm run desktop:start` | Build, then run the app in Electron (development). |
| `npm run desktop:dist` | Build an unsigned macOS arm64 DMG and ZIP into `release-desktop/` (git-ignored). |
| `npm run desktop:test` | End-to-end checks against the packaged desktop app (macOS arm64). |
| `npm run desktop:test:migration` | Export and import checks against the packaged desktop app. |

A demo account is shown in the "Akun demo" box on the sign-in page, with an auto-fill button. You can also register a new account; it exists only in your browser. Use throwaway values and never real personal data.

To reset sample data: **Profile → Atur ulang data demo**.

---

## Environment configuration

The only configuration variable is **`VITE_FEEDBACK_FORM_URL`**, the public fill-in URL of a Google Form.

```bash
# .env.example
# Public Google Form URL for the feedback card. Must be the public "viewform" link
# (docs.google.com/forms/... or forms.gle/...). Never the form's edit URL.
VITE_FEEDBACK_FORM_URL=
```

For local use, copy it to `.env.local` (git-ignored via `*.local`) and fill in your own public form link.

How it behaves:

- Variables prefixed with `VITE_` are **embedded in the public JavaScript bundle at build time**, so use only values that are safe to publish.
- If the variable is empty or invalid, the feedback card is simply not rendered.
- `src/config.ts` accepts only `https` URLs on `docs.google.com/forms/…` or `forms.gle`, and rejects edit URLs.
- `vite.config.ts` goes further and **fails the build** if the value looks like a form *edit* URL, so a management link cannot be shipped by mistake.
- On Render the variable is declared with `sync: false`, so its value is set in the Render dashboard and is never stored in the repository.

No secrets, API keys, or tokens are required to run or build this project.

---

## Testing and quality assurance

What exists, and what does not, is stated plainly here. Results below were produced on **13 December 2026** on macOS (Apple Silicon).

| Layer | Command | Status |
|---|---|---|
| **Static type checking** | `npm run typecheck` | Passes. TypeScript strict mode with unused-code checks. |
| **Build validation** | `npm run build` | Passes. Vite reports a bundle-size warning (main chunk about 550 kB before gzip, about 170 kB gzipped) because there is no route-level code splitting yet. |
| **Desktop end-to-end (packaged Electron app)** | `npm run desktop:test` | 29 checks, all passed. Covers the Electron security settings (context isolation, sandbox, CSP, blocked navigation and external links), page rendering and SPA refresh, demo login, creating a thread, answering, upvoting, persistence across restarts, logout with route protection, and renderer error monitoring. Runs against an isolated temporary profile. |
| **Data migration (packaged Electron app)** | `npm run desktop:test:migration` | 24 checks, all passed. Covers export format and checksum (without the login session), the explicit confirmation step and cancellation, rejection of invalid files, a valid import, the automatic safety snapshot and its restore, and persistence after restart. |
| **Production smoke check** | Manual, with Playwright | The production URL returned HTTP 200, and the landing page, forum, dashboard, and chat page loaded with no console errors while the media for this README was captured. This was an observation, not an automated suite. |

**Not present in the repository:** unit or component tests, automated browser tests of the web build, a CI pipeline, and coverage measurement. No coverage figure is claimed. The desktop E2E scripts require a locally built macOS arm64 app (`npm run desktop:dist`).

---

## Deployment

**Web: Render Static Site.** Production: **<https://menjadi-tangguh.onrender.com>**

Deployment is described by [`render.yaml`](render.yaml):

- `runtime: static`, deployed from the `main` branch, with `autoDeployTrigger: commit`.
- Build command: `npm ci && npm run build`. Publish directory: `dist`.
- `NODE_VERSION=22`, and `ELECTRON_SKIP_BINARY_DOWNLOAD=1` so the large Electron binary is not downloaded for a web-only build.
- `VITE_FEEDBACK_FORM_URL` is declared with `sync: false` and set in the Render dashboard.
- A rewrite of `/*` to `/index.html` so refreshing a nested route (for example `/komunitas/…` or `/app/profil`) does not return a 404.
- Response headers: long-lived immutable caching for `/assets/*`, plus `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`. A Content-Security-Policy is not configured for the web deployment (the Electron build does set one).

Deploy flow: push to `main` → Render runs the build → `dist/` is published.

### Desktop prototype (macOS)

`npm run desktop:dist` packages an unsigned, un-notarized Apple Silicon build as an **internal prototype** (installers are git-ignored and not distributed from this repository). macOS Gatekeeper will warn about it. Developer ID signing and notarization scripts exist but have not been run against real Apple credentials. See [`DESKTOP.md`](DESKTOP.md) (Indonesian) for details.

---

## Engineering decisions and trade-offs

| Decision | Why | Trade-off |
|---|---|---|
| **Frontend-only architecture** | The goal was to validate product flow, content, and UX quickly, with zero infrastructure cost and no handling of real personal data. | Nothing is shared between users or devices, so it is not a real community yet. |
| **LocalStorage behind a service layer** | Simple and instantly available. All reads and writes go through one module, with versioned keys, so replacing it with an API is localised. | Typically a few MB per-origin limit, synchronous API, data lost if the browser is cleared, no concurrency or sync. The backup export and import feature partly mitigates data loss. |
| **Demo authentication** | Lets reviewers experience member-only flows without a server. | Client-side checks are not a security boundary, and the hashing scheme is demo-only. It must not be used with real credentials. |
| **Static hosting on Render** | Cheap, simple Git-based deploys, and an output that Electron can also reuse. | No server-side logic and no server-side rendering or SEO pre-rendering. |
| **Google Forms for feedback** | Collects structured feedback without building and securing a backend. The app stores nothing. | Form content and data handling are controlled by Google Forms. The public URL is embedded in the bundle by design. |
| **Electron for desktop** | Reuses the existing build for an installable prototype, with a hardened main process (custom protocol, CSP, sandbox, no Node integration in the renderer). | Larger download than the web app, an unsigned build, and macOS arm64 only. |
| **Rule-based chat and ranking** | Deterministic, explainable, and testable without external services or model costs. | Chat responses are scripted and shallow. It is a UX simulation, not a support service. |
| **Single bundle** | Keeps the build simple. | No route-level code splitting yet (see the build warning above). |

---

## Known limitations

- **No shared backend or database.** Data is per browser and per device, and is erased when the user clears site data.
- **Authentication is a demonstration**, not production-grade identity management. There is no server-side session, password reset, email verification, or OAuth.
- **Chat and video consultation are simulations.** There is no AI model, no real counsellor, no real-time communication. Counsellor profiles are illustrative.
- **Moderation and reporting are local simulations.** Nobody reviews reports.
- **Content is sample content**, not medical or professional advice. Emergency contact numbers shown in the product need re-verification before launch.
- **No automated tests for the web build** and no CI pipeline. Desktop E2E tests exist but only run locally against a packaged macOS app.
- **Desktop build is an unsigned internal prototype** for Apple Silicon only.
- **Accessibility has not been formally audited**, and there is no internationalisation framework (the UI is Indonesian only).
- **Privacy and data governance work is outstanding.** Before handling any real user data, processing must have a lawful basis and comply with Indonesia's Personal Data Protection Law (UU No. 27 of 2022). The specifics need review by the legal and compliance team.

---

## Future roadmap

None of the items below are implemented. They are realistic next milestones, roughly in order.

1. **Shared backend and database:** replace `storageService` with an API and a relational database, keeping the existing service interfaces.
2. **Secure authentication and authorisation:** server-side sessions or tokens, a modern password hashing algorithm, email verification, OAuth, and role-based permissions (member, moderator, admin).
3. **Multi-user community persistence:** shared threads and votes across users, notifications, pagination, and server-computed Hot Threads.
4. **Real moderation:** a report queue, moderator tooling, and audit logs.
5. **Real consultation and communication:** integrate qualified professionals and a proper communication stack (scheduling, chat, WebRTC video), with clinical-safety and escalation review. This is only appropriate after legal and professional oversight is in place.
6. **Privacy and data governance:** a data inventory, lawful bases and consent, retention and deletion, data-subject rights, and an incident-response process aligned with the applicable regulation.
7. **Quality and operations:** unit and component tests, browser E2E tests, a CI pipeline, accessibility audit, production monitoring and error reporting, and route-level code splitting.

---

## Project ownership

Designed and built by **Kal** as a product and engineering portfolio project. Source: <https://github.com/93kryptonian/Menjadi-tangguh>. No open-source license file is included in this repository.

The Menjadi Tangguh name and logo are part of the product identity and are used here unchanged.
