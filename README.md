# CI/CD Demo App — Task Tracker

A deliberately small React + TypeScript app, built specifically as a **CI/CD practice project**. The app itself doesn't matter much — what matters is the pipeline around it. Use this to build real, hands-on CI/CD experience before a frontend interview.

## What's here

- **App**: a small task tracker (add/toggle/delete/filter tasks) — React 19 + TypeScript + Vite
- **Tests**: 24 tests total
  - `src/taskUtils.test.ts` — unit tests for pure business logic (no rendering)
  - `src/App.test.tsx` — component/integration tests using React Testing Library (user interactions: typing, clicking, form submission)
- **Lint**: `oxlint` (fast Rust-based linter, drop-in for this project)
- **Type checking**: `tsc --noEmit`
- **CI/CD**: three GitHub Actions workflows (see below)

## Local setup

```bash
npm install
npm run dev          # start dev server
npm run lint          # lint
npm run typecheck     # type check
npm run test           # run tests once
npm run test:watch     # run tests in watch mode
npm run test:coverage  # run tests with coverage report
npm run build           # production build → dist/
npm run preview         # preview the production build locally
```

## The CI/CD pipeline

### `.github/workflows/ci.yml` — runs on every PR and every push to `main`

Four jobs: `lint`, `typecheck`, and `test` run in parallel (this is the "fast feedback" pattern — no reason to run them sequentially since they don't depend on each other). `build` only runs if all three pass — this is the quality gate: **a broken build never produces a deployable artifact.**

The build artifact is uploaded tagged with the commit SHA (`dist-<sha>`), so any deployed version can be traced back to an exact commit.

### `.github/workflows/deploy.yml` — runs after CI succeeds on `main`

Rebuilds and deploys to **GitHub Pages** (free, zero external signup — good for practicing the deploy mechanics without any AWS/Netlify account setup). It only triggers if the CI workflow on that commit passed (`workflow_run` + conclusion check) — a failed CI run can never trigger a deploy.

### `.github/workflows/rollback.yml` — manually triggered

This is the one to actually practice with. From the **Actions** tab → **Rollback** → **Run workflow**, give it the SHA of a previous good commit, and it rebuilds and redeploys exactly that version — bypassing whatever is currently on `main`. This simulates the single most commonly-asked CI/CD interview scenario: _"a deployment just broke prod, what do you do?"_

## Getting this live on GitHub Pages (takes ~5 minutes)

1. Create a new empty repo on GitHub, then from this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: CI/CD demo app"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. In your repo on GitHub: **Settings → Pages → Source → GitHub Actions**. That's it — no extra config needed, the `deploy.yml` workflow handles the rest.
3. Push a commit (or the initial push will already trigger it) and watch the **Actions** tab — you'll see `CI` run, then `Deploy` run after it.
4. Your app will be live at `https://<your-username>.github.io/<repo-name>/`.

   > Note: if the built assets 404 once deployed, add `base: '/<repo-name>/'` to `vite.config.ts`'s `defineConfig` — GitHub Pages serves the repo from a subpath rather than the domain root.

## Exercises to actually build the interview muscle memory

Do these in order — each maps to a real interview question from the prep doc:

1. **Break a test on purpose**, push it in a PR, and watch the `CI` workflow fail and block merge. This is what "quality gate" means in practice.
2. **Merge a change to `main`**, watch `CI` → `Deploy` run in sequence, and confirm the live site updated.
3. **Practice a rollback**: note the current commit SHA, push a deliberately broken change (e.g., make `App.tsx` throw), let it deploy, then use the `Rollback` workflow with the previous good SHA to fix it. Time yourself — this is exactly what you'd narrate in a "walk me through a rollback" interview answer.
4. **Add a manual approval gate**: in **Settings → Environments → github-pages**, add yourself as a required reviewer. Now every deploy waits for manual approval — this is the "promote to prod" pattern from bigger companies' pipelines.
5. **Speed up CI**: intentionally check how long the `test` job takes, then try splitting `taskUtils.test.ts` and `App.test.tsx` into separate parallel jobs instead of one `test` job — a small-scale version of the "how do you speed up a 25-minute pipeline" answer.
6. **Add a bundle size check**: install `size-limit` or a simple `du -sh dist/` check as a step in `ci.yml` that fails the build if the bundle crosses a threshold — this is the "quality gate" pattern extended to performance, not just correctness.

## Extending toward a "senior-level" pipeline

Once steps 1–6 feel natural:

- Turn this into a two-package **monorepo** (e.g., split out a shared `Button` component into its own package) using Turborepo or Nx, and change CI to only test/build what changed
- Swap the GitHub Pages deploy for **S3 + CloudFront**, and implement cache-busting/CDN invalidation by hand
- Add a staging environment that deploys automatically on every merge to `main`, with production requiring the manual approval gate from exercise 4
