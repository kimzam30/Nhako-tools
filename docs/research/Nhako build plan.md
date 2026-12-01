# Nhako Tools: build plan for the rival-analysis recommendations

Written 2026-11-22. Source: docs/research/Nhako Tools rival analysis.md (artifact https://claude.ai/artifact/M2qEWovoPHCtym38xcP4MF), plus a read of the repo at commit a861cb6.

## What the repo check changed

1. **Indexing is the real blocker, not page count.** docs/seo-offsite-checklist.md (22 Nov) shows Search Console has **1 indexed page**, with 248 "Discovered – currently not indexed". Google knows the URLs but won't crawl them, because almost nothing links to the site. Adding 64 more pages before that is fixed only adds to the "discovered" pile. So off-site links come first, and new pages ship in small batches.
2. **The background-removal licence risk is lower than the report said.** The ISNet weights come from `huggingface.co/Ko033/isnet-general-use-onnx`, a repack of DIS ISNet, not from the AGPL imgly package. The second model comes from `onnx-community/ormbg-ONNX`. Both licences still need confirming on their model cards and the upstream repos.
3. **Already done:** PERKESO Lindung 24 Jam is in `src/tools/calc/payroll-my.ts`, with official sources and "checked" dates. The Android TWA has a full plan (plan.md) and was proven on 29 Sep. Video compress, extract-audio and transcribe exist.
4. **Still missing:** a foreign-worker EPF mode (no match in payroll-my.ts), task events, and `<lastmod>` in the sitemap.

## Phases

### Phase 0 (week 1–2): get crawled and measure

| # | Work | Where | Done when | Tools |
|---|---|---|---|---|
| 0.1 | Work through docs/seo-offsite-checklist.md: nhako.com, bazaar and search sites link to tools; GitHub website field; social bios; deploy the Bing verification meta tag; submit the sitemap in Bing; IndexNow | Off-site plus BaseLayout.astro | Bing verified; at least 5 crawlable external links live | claude-in-chrome (Bing and GSC consoles), github MCP (repo About/website) |
| 0.2 | Directories and communities: AlternativeTo (as an alternative to iLovePDF, Smallpdf and remove.bg), Product Hunt, Show HN, Lowyat, r/malaysia, r/MalaysianPF | Off-site | 10 listings or posts with links | Manual. Claude drafts the copy in EN and BM |
| 0.3 | Accurate `<lastmod>` from the git commit time of each page's source | astro.config.mjs (sitemap `serialize`) | sitemap-0.xml has lastmod on every URL | Code |
| 0.4 | Cookieless task events: tool_open, file_added, run_ok, run_error, download and ms-to-result. No file names or content, only tool slug, locale, device class and duration. Send with `navigator.sendBeacon` to a Supabase edge function that writes to a `tool_events` table (Supabase is already wired for feedback). Update privacy.astro. | src/tools/run-tool.ts, FileToolRunner, new supabase migration and function | Events visible in Supabase for all 50 tools; a daily rollup view | supabase-personal MCP (migration, deploy_edge_function, execute_sql) |
| 0.5 | Fix the stale GitHub About text ("22 utilities", "no analytics") and the README MD5 note | GitHub, README | Matches the site | github MCP |
| 0.6 | Day-0 baseline: GSC export, PageSpeed (mobile, 3 runs, median) for Nhako, iLovePDF and Smallpdf | reports/ | Baseline file saved | claude-in-chrome on pagespeed.web.dev |

### Phase 1 (week 2–4): pages where the giants have nothing

| # | Work | Done when |
|---|---|---|
| 1.1 | **Done 2026-11-22, no swap needed.** ISNet (Ko033 repack of xuebinqin/DIS, ONNX via rembg) is Apache-2.0. ormbg (onnx-community, from schirrmacher/ormbg, a DIS fork) is Apache-2.0. BiRefNet-lite is MIT and MODNet is Apache-2.0, so both are valid fallbacks. The ormbg training-data licences and rembg's LICENSE were not checked. Still to do: an Apache-2.0 credits entry naming DIS, ormbg and MODNet, with a licence link and a note that the ISNet weights were modified (aux outputs stripped). | Credits/licence notice live on the about or privacy page |
| 1.2 | remove.bg-alternative copy on the existing `/image/remove-background` and its `/ms` page: "free, no upload, full resolution, no account". Process at about 1024 px and upscale the mask. Cross-link to the passport-photo tool. Ship before or around 1 Dec. | Live in EN and MS; the result downloads at the original resolution |
| 1.3 | Government-portal pages as registry `variants`, so they reuse the existing engines: SPA MyResume (image under 1 MB, JPG/PNG only, with a "PDF to JPG for SPA" path), HRMIS certificate, MyOnline Pasport photo, LHDN/KWSP upload, SPP. Each gets unique copy: the portal's rule with its source and date, a worked example and common mistakes. Add 300 KB presets for PDF and image. | About 16 URLs, each with a cited portal rule. Unverified limits (SPP 300 KB, Pasport KB) are labelled "reported", not stated as fact |
| 1.4 | Payroll: add a foreign-worker mode (EPF 2% + 2% from Oct 2025 wages), make the SKBBK opt-in/out toggle visible, show a "rates checked" date on the page, and split out PCB, EPF (75/15/10 accounts) and income-tax pages. | Unit tests against LHDN e-PCB 2026 for 5 sample salaries |

Ship 1.2 first, then 1.3 in two batches of about 8 URLs. Request indexing for about 10 URLs a day in GSC.

### Phase 2 (week 4–8): breadth rivals have and we don't

| # | Work | Engine | Effort |
|---|---|---|---|
| 2.1 | Format-pair converter pages (webp-jpg, png-jpg, jpg-png, heic-pdf, avif-jpg, png-pdf, jpg-webp, pdf-png) as variants of Convert image and JPG to PDF | Existing | S |
| 2.2 | Fill PDF forms and add text | pdf-lib AcroForm plus text overlay | M |
| 2.3 | True redaction: rasterise the affected pages and burn in boxes; warn that text on those pages stops being selectable | pdf.js render plus pdf-lib | M |
| 2.4 | Video tools: convert, trim, video to GIF, mute | ffmpeg.wasm / mediabunny (already loaded) | S–M |
| 2.5 | Per-university CGPA presets (UiTM, UKM, USM, UPM, UTM), each scale checked against the official academic handbook | Existing cgpa.ts | S |

### Phase 3 (week 6–12): apps and the heavier work

| # | Work | Notes |
|---|---|---|
| 3.1 | Android TWA on Play Store, adding `share_target` and `file_handlers` to the manifest | Follow plan.md. Needs the signing key and a Play Console account, which only you can set up |
| 3.2 | Lighter first run on low-end Android: MODNet for portraits, quantised models, a size warning before large downloads | Test on the Tab and Flip devices over adb |
| 3.3 | PaddleOCR (ONNX Runtime Web) as an option for phone photos and receipts | Benchmark on Malay text first |
| 3.4 | Later and optional: PDF to Excel, on-device AI summarise (WebGPU LLM, licence and RAM research needed), photo restore and upscale | Each needs its own research spike |

## Revised 90-day KPIs (from today)

Given 1 indexed page today, the report's 40–70% target depends on Phase 0 links landing in the first two weeks.

| KPI | Day-90 target |
|---|---|
| Indexed (GSC) | 30–60% of the sitemap, with the top 20 EN pages and their /ms pairs indexed first |
| Impressions / clicks (cumulative) | 2K–20K / 20–200 |
| Long-tail keywords in the top 10 | 5–15 of the 20 in the report |
| Referring domains | 15 or more |
| Mobile Lighthouse | Performance ≥90; LCP ≤2.5 s at p75 |
| Task success | run_ok/run_start ≥90% per tool (from the 0.4 events); merge, compress and remove background stay at 3 taps or fewer |

## Tooling

Already available in this setup:

| Need | Tool |
|---|---|
| Event table, edge function, rollups | supabase-personal MCP |
| Repo About text, PRs, issues per phase | github-personal MCP |
| GSC, Bing Webmaster, PageSpeed, directory submissions (your logged-in browser) | claude-in-chrome |
| Page design for new landing pages, UX review | impeccable skill, frontend-design skill |
| E2E and mobile tests (existing Playwright projects for android, ios, ipados) | playwright-cli skill, `npm run test:e2e:mobile` |
| See a change running | run skill |
| Review each phase before merge | code-review skill (medium), security-review for the events endpoint |
| Weekly GSC and events report | schedule skill (cloud routine), once GSC access is wired up |
| Rate and portal-rule checks, model licences | deep-research skill |
| Tracking state and decisions in the vault | project-state skill |

Worth adding:

| Plugin | Why | Caveat |
|---|---|---|
| SEO GSC Wizard | Lets Claude read GSC indexing, queries and pages directly for weekly reports and the KPI table | Community plugin; gives a third party access to GSC |
| HarborRank SEO | Live keyword data, to fill the missing Malaysian search volumes | Community; paid after a 7-day trial. Google Keyword Planner (free with an Ads account) is the alternative |

Not needed: Google Ads tools (no ad spend), mobile device clouds (the Playwright projects and the real devices cover this).

## How to run it

- One worktree session per phase item group, so nothing collides with the main session's E2E work: Phase 0 code (0.3, 0.4), Phase 1 pages (1.2, 1.3), Phase 1 payroll (1.4). Off-site items 0.1 and 0.2 are yours, with Claude drafting copy and driving the browser where you are logged in.
- Each session ends in a PR, gets a code review, and passes `npm run typecheck && npm test && npm run test:e2e` before merge.
- Re-run the rival grid in 90 days with the same deep-research setup.
