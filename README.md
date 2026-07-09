# ✨ PromptCraft — AI Prompting Learner

An educational web app that helps you improve your AI prompting skills through **learning by
experience**: short theory lessons, interactive try-outs, and a practice field that scores your
own prompts and tells you exactly how to improve them.

**Live app:** https://varkonyiz.github.io/ai-promting-learner/

## What's inside

- **📚 Learn** — 8 focused lessons on well-known prompting techniques (clear instructions, role
  prompting, context & background, few-shot examples, step-by-step reasoning, output formatting,
  constraints, iterate & refine). Each lesson pairs the theory with a weak vs. strong example and
  an interactive playground with live checks.
- **✍️ Practice field** — paste or write any prompt and get an instant heuristic evaluation:
  a 0–100 score, a grade, what already works, and the highest-impact improvements — mapped back
  to the lessons.
- **🏆 Gamification** — XP, levels, badges, daily streaks, and personal-best bonuses, built on a
  positive-feedback philosophy: progress is always celebrated, never punished.

## Privacy & security by design

- **Fully client-side.** There is no backend and no third-party calls — prompts are analyzed in
  the browser and never leave the device.
- **Progress stays local.** XP, badges, and history live in `localStorage` only.
- **Strict Content Security Policy** (`script-src 'self'`, no remote origins) plus
  `no-referrer`, and no external fonts, scripts, or trackers.
- **Open-source dependencies only** — the runtime dependency surface is Angular itself
  (MIT-licensed), nothing else.
- **Hardened CI/CD** — the deploy workflow runs with least-privilege permissions
  (`contents: read`; `pages: write`/`id-token: write` only in the deploy job) and installs
  dependencies with lockfile-exact `npm ci`.

## Development

Requires Node.js 22.12+ (or 20.19+/24+).

```bash
npm ci                # install dependencies
npm start             # dev server at http://localhost:4200
npm run build         # production build into dist/prompt-craft/browser
npm run build:pages   # deployable GitHub Pages build (base href + 404.html SPA fallback)
```

Note: the `/ai-promting-learner/` base href in `build:pages` must match the repository name —
update it if the repository is ever renamed.

Built with [Angular 21](https://angular.dev) (standalone components, signals, zoneless).

## Deployment

Every push to `main` triggers `.github/workflows/deploy.yml`, which builds the app with the
`/ai-promting-learner/` base href, adds a `404.html` SPA fallback for deep links, and publishes
it to GitHub Pages via the official `actions/deploy-pages` action. Pull requests run the build as
a CI check without deploying.

One-time repository setting (only if the first deploy doesn't enable it automatically):
**Settings → Pages → Build and deployment → Source: GitHub Actions**.
