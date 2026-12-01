# Folder map: everything for Nhako Tools lives in this folder

Since 2026-12-01, all Nhako Tools work sits inside `/mnt/d/Work/Nhako-tools`
(also reachable as `~/Work/Nhako-tools`). Open this one folder in Antigravity or
Claude Code and you can see every branch and every plan.

```
Nhako-tools/                  ← the main checkout, branch `main` (what is live)
├── src/ e2e/ scripts/ ...    ← the site itself
├── docs/
│   ├── WORKTREES.md          ← this file
│   ├── plans/2026-11-22-parallel-work.md   who owns which files, merge order
│   ├── qa/2026-11-22-e2e-and-audit.md      E2E + audit results
│   ├── research/                            rival analysis + phased build plan
│   └── seo-*.md                             search work and off-site drafts
├── PRODUCT.md, .impeccable/  ← the Dompet rebrand brief and design reviews
└── worktrees/                ← git-ignored; one folder per side branch
    ├── rebrand/   branch rebrand-dompet   the new look (Dompet)
    ├── growth/    branch growth-phase1    new tools and presets
    └── seo/       branch seo-phase0       search and crawling (fully merged)
```

## What a worktree is

Each folder under `worktrees/` is a full second copy of the repo checked out on
its own branch, sharing one git history with `main`. You can edit, build and
test in it without touching `main`. A commit made there is on that branch only
until it is merged into `main`.

- See them all: `git worktree list`
- Make a new one: `git worktree add worktrees/<name> -b <branch> main`
- Remove one after merging: `git worktree remove worktrees/<name>`
- Never move them with plain `mv`; use `git worktree move` (or run
  `git worktree repair` afterwards).

`worktrees/` is listed in `.gitignore`, `tsconfig.json` and `eslint.config.js`,
so `main`'s build, typecheck and lint never read the side branches.

## Rules that keep parallel work safe

1. **One branch, one owner.** Edit only inside your own worktree and your own
   files (table in `docs/plans/2026-11-22-parallel-work.md`).
2. **Only `main` deploys.** Vercel deploys every push to `main`. Side branches
   are merged into `main` after `npm run typecheck && npm test` and
   `npx playwright test --project=chromium` pass on the merged result.
3. **Merge order:** Growth batches as they finish, then the rebrand last
   (largest). After a merge that changes page text, run `npm run build` and
   commit the regenerated `scripts/seo-lastmod.json`.
4. **Ports:** the main checkout serves previews on 4398 and 4399 (the phone
   tests use them). Any other copy serves on 4391.
5. **Stop only what you started**, by its own process ID. Never `pkill` or
   `killall` a pattern: other agents' servers share the machine.
6. **Owner OK first** for pushes, Supabase changes and edge-function deploys.

## Each folder in one line

| Folder | Branch | State on 2026-12-01 |
|---|---|---|
| `.` | main `c8a92a0` | Live. Desktop E2E 440/440. |
| `worktrees/rebrand` | rebrand-dompet | Mid-merge of `main`: one conflict in `scripts/seo-lastmod.json`. Then 8 review fixes. |
| `worktrees/growth` | growth-phase1 `62b9bc6` | Fill PDF form built; rebase onto `main` and add its real-file test before merging. |
| `worktrees/seo` | seo-phase0 `923d00b` | Fully merged. Kept for the post-rebrand README and font preload. |
