# Nhako wins on privacy, loses on reach

Research date: 22 Nov 2026. Sources: five research-note files (baseline, PDF giants, converters/TinyWow, image-AI/local-first, Malaysia local). "(est.)" = estimate; "n/a" = not applicable; "not found" = looked for, no data.

## 1. Executive summary

**Bottom line.** Nhako Tools is the only rival in this set that does **all** processing on the device, with **no upload, no account, no daily cap and no watermark** across 50 tools in English and Malay [1][2]. Every PDF giant uploads files: Adobe's own page says its desktop app is the option for confidential files [20]. Even PDF24, the closest free rival, merges and compresses PDFs "in the cloud on our servers" [32]. Nhako also needs the fewest in-page taps (2 for compress, 3 for merge).

**The gap is reach, not features.** The rivals' traffic runs from about 1.5M visits a month (TinyWow) to about 303M (iLovePDF) [24][45]. Nhako has no public traffic figure. A web search for its own domain returned only GitHub pages, which is a weak sign of low visibility. Nhako also has **no task-level analytics**, so it cannot measure success, errors or downloads today.

**Where Nhako can win.** Generic Malay head terms ("mampatkan pdf", "gabungkan pdf") are owned by iLovePDF /ms, Smallpdf /ms-MY and Adobe /my_ms [26][27][28]. Nhako's realistic ground is **Malaysia-specific intent** that the giants do not serve:
- exact KB targets, such as "compress pdf to 200kb"
- government-portal upload rules (SPA MyResume, SPP, HRMIS, MyOnline Pasport)
- bilingual payroll calculators that handle 2025–26 rule changes (foreign-worker EPF, PERKESO Lindung 24 Jam)
- a free, no-upload background remover

**Time-sensitive items**

| Item | Date | Verification | Action |
|---|---|---|---|
| remove.bg standalone website reportedly closes; web users go to Canva (background remover is Pro-gated), API users to Leonardo.Ai | **1 Dec 2026, 09:00 CET** (9 days away) | **Medium.** Four third-party sources agree on the date [46][47][48][49], one of them a competitor quoting remove.bg/faq. The official FAQ as fetched only says functionality is "migrating… into the Canva platform" and does not show the date [50]. | Ship EN/MS "remove background free, no upload" pages now. Search rankings for "remove background" / "buang latar belakang" are likely to shift in Dec 2026–Q1 2027 (est.). |
| PERKESO Lindung 24 Jam (SKBBK): 0.75% employee deduction from 1 Jun 2026, later made voluntary for locals and mandatory for foreign workers | In force; status contested | **Low–medium.** Sources conflict on status [85][86] | Add an opt-in/opt-out toggle and a foreign-worker mode; show a "rates checked" date. |
| Budget 2027 PCB changes | When LHDN publishes the 2027 PCB spec | Medium. Havahr states it will wait for the spec [83] | Pre-build the update; this is a refresh window that rewards first movers. |
| Ownership churn at TinyWow (Jenni AI, which Digital Science acquired in Oct 2026) | Oct 2026 | Medium [97][98] | Watch only. TinyWow traffic is about 1.5M/mo, which is low [45]. |

**What to build next, in priority order:**
1. Event tracking and Search Console set-up.
2. A remove.bg-alternative push. Clear the licence on the background-removal weights first.
3. Portal and size landing pages for Malaysian government uploads.
4. A payroll-calculator suite.
5. Format-pair converter pages.

Then: fill and sign forms, true redaction, an Android TWA with share-target, per-university CGPA pages, and video tools (§5).

## 2. Nhako baseline

| Attribute | Value | Source |
|---|---|---|
| Tool count | **50** (not 49): PDF 24, Image 11, Developer 9, Media 4, Calculators 2. Plus 15 preset variants (PDF compress 100 KB–2 MB ×5, image compress 20 KB–1 MB + SPA MyRésumé ×7, Office-to-PDF ×3). | registry.ts; [1][2] |
| Indexable URLs | **150** = 75 EN + 75 /ms (1 home + 4 static + 5 categories + 50 tools + 15 variants, per locale). Live sitemap: 150 `<loc>`, 300 hreflang alternates, **no `<lastmod>`**. | [2] |
| Processing | 100% on the device: pdf-lib, pdf.js, qpdf-wasm, ffmpeg.wasm/WebCodecs, Tesseract.js, transformers.js/ONNX, LibreOffice-wasm. Static Astro 5 + Preact islands; tool pages ship 36–43 KB of JS. | README |
| Limits | No file-size or daily cap; device memory is the only bound. First-run downloads are heavy: LibreOffice 77 MB, Whisper 41–250 MB, background models ~45 MB, ffmpeg ~31 MB, Tesseract ~15 MB. Office to PDF is desktop-class only. | README |
| AI | Whisper transcription (Malay WER 24.9–40.6%), background removal (ISNet / ormbg), passport photo (MODNet). All on the device. No LLM. | registry |
| Languages | EN + BM on every page. OCR and transcription support Malay. | [3] |
| Apps | Installable PWA with offline support. Android TWA, `share_target` and `file_handlers` are only on the roadmap. | README |
| SEO markup | Every tool page has canonical, en/ms/x-default hreflang, and JSON-LD for SoftwareApplication, FAQPage and BreadcrumbList. **FAQ rich results are now shown only for government and health sites, and HowTo rich results are deprecated** [5]. | [5] |
| Analytics | Vercel Web Analytics page views only. **No custom events** (tool_run, download, error). GSC status unknown. | BaseLayout.astro |
| Performance | Self-reported Lighthouse 100/100/100/100, LCP 1.1–1.4 s (18 Sep 2026; desktop or mobile not stated). | README |
| Taps to result (in-page, OS picker excluded) | **Compress PDF 2, Compress image 2** (the file runs as soon as it is picked; the size presets also take 2). **Merge PDF 3** (drop files, Combine, Download). | FileToolRunner.tsx, MergePdf.tsx |
| Stale metadata | The GitHub "About" text still says "22 utilities" and "no analytics". | [4] |

## 3. Scoring grid

Tap counts for rivals are estimates from page flows, not tested on devices, and some rival counts include the OS file picker. Nhako's counts exclude it. Traffic is visits per month unless noted otherwise.

| Site | Tools | Free limits | Upload vs on-device | AI | Mobile / desktop apps | Languages (Malay?) | Pricing (USD unless noted) | Taps: merge / compress PDF / compress image | SEO pattern | Traffic (source, month) |
|---|---|---|---|---|---|---|---|---|---|---|
| **Nhako Tools** | 50 + 15 variants | **None**: no daily cap, no size cap beyond device RAM | **On-device** | Whisper, background removal, passport photo (on-device) | PWA only | EN + **MS** | Free, no ads noted | **3 / 2 / 2** | /cat/tool + **size variants**; FAQ/SoftwareApp JSON-LD; hreflang; 150-URL sitemap, no lastmod | Not found (brand search returned GitHub only) |
| iLovePDF (+iLoveIMG) | ~32 PDF tools [14] | No published task cap. Per task: merge 25 files/100 MB; compress 2 files/200 MB; Office/OCR 1 file/15 MB [13] | Upload (regional servers) [13] | Summarize/Translate are Premium + credits; basic OCR free [13] | Desktop + mobile are **Premium only** [13] | 26 locales incl. **/ms** (51 URLs) [14] | Premium $7/mo or $4/mo yearly [13] | 4 / 3–4 / 3 (est.) | One page per tool × 26 locales; ~1,415 URLs; no JSON-LD or hreflang in served HTML; no size pages [14] | **303M** (Semrush, Oct 2026) [24]. Similarweb ~280M/3 mo (Sep 2026) [94], which conflicts |
| Smallpdf | "30+"; ~58 tool slugs [15][16] | ~**2 tasks/day** (third-party) [18]; "Basic compression" only [15] | Upload [15] | Chat/Summarize/Translate "Limited" on Free; 50 MB AI cap [15] | Mobile + desktop; limited free tasks [15] | 25 locales incl. **ms-MY** (125 URLs) [16] | ~$15/mo, ~$9–10/mo yearly (est.; vendor page JS-rendered) [19] | 3 / 3–4 / not found | 5,248 URLs with hreflang; FAQPage + HowTo + AggregateRating; no size pages [16][17] | **46.9M** (Semrush, Oct 2026) [25] |
| PDF24 | ~120 per locale [30] | "No limits"; size cap not published [31][32] | **Mixed**: PDF tools upload to EU servers; some image tools run in the browser [32][33] | None found | Windows Creator (offline); PWA; Chrome extension; no native mobile app [31] | 43 locales, **no Malay** (Indonesian only) [29][30] | Free, ad-funded [31] | 4–5 / ~4 / 3–4 (est.) | /{locale}/{slug}; 5,633 URLs; WebApplication + AggregateRating; no FAQ/HowTo JSON-LD [30] | **20.7M** (Similarweb, Oct 2026) [42] |
| Adobe Acrobat online | ~45 online tools [20] | Sources conflict: about 1 free use per tool, or "unlimited with a free account"; 100 MB files (compress 2 GB) [21][22] | Upload [20] | Chat, summary, presentation; paid (Studio) [22][23] | Reader mobile + Acrobat desktop (paid) [22] | **/my_ms** Malay set (~40 URLs) [28] | Std S$20.09 / Pro S$26.79 / Studio S$33.50 per month (SG, annual) [23] | 3–4 / 3–4 / 3–4 (est.) | One URL per tool; long FAQ; schema not checked (403) [20] | Not separable from adobe.com |
| CloudConvert | "200+ formats" | **10 conversions/day**, 1 GB, 5 min [34] | Upload | None found | iOS, Android, Google Workspace add-on [93] | EN only, **no Malay** | 1,000-credit packs/subscriptions; prices not rendered [34] | ~4–5 for any conversion (est.) | /{a}-to-{b}; **no sitemap**; no JSON-LD | **23.4M** (Similarweb, Oct 2026) [43] |
| Convertio | "200 formats"; ~9,358 pages per locale [38] | Conflicting: 1 GB + 10/day [35], or 100 MB + 10 min/day [36] | Upload | OCR only | Chrome extension | 17 languages, **no Malay** [37] | Lite $11.99/mo ($6.99 yearly) up to Custom $54 [37] | ~4–5 (est.) | /{a}-{b}/ × locales = **159,083 URLs**; Product + AggregateRating [38] | **20.9M** (Similarweb, Oct 2026) [44] |
| TinyWow | ~85 in nav; 307 sitemap URLs [39][40] | Unpublished; ads + CAPTCHA; AI daily caps per reviews [39][41] | Upload (deleted after 1 h) [39] | Many: writing, background removal, photo restore, object removal, image generator [39] | Web only | EN only, **no Malay** [40] | Premium $20/mo, $15/mo yearly [39] | ~4–6 + CAPTCHA (est.) | /cat/tool, /converter/a-to-b; 307 URLs [40] | **~1.5M** (Similarweb, Oct 2026) [45] |
| remove.bg (closing 1 Dec 2026) | 1 | Free preview **≤0.25 MP**; full resolution costs 1 credit [51] | Upload | Background removal only | Win/Mac/Linux, Android, Photoshop plug-in, API; all ending [46] | ~30 locales (unverified) | 40 credits $9/mo; 3 credits $3 [46] (third-party) | n/a / n/a / n/a (background removal ~2, est.) | Per-use-case pages (unverified); domain becomes a redirect | **59.3M/3 mo** (Similarweb, Aug 2026) [52]; 69.7M (Semrush, May 2026) [53] |
| Canva (image AI) | Hundreds of features | Free: "limited" AI; **background remover is Pro-only** per guides [54][55] | Upload | Magic Studio suite | Mobile + desktop | **ms-MY** UI locale [56] | Pro $18/person/mo; Business $25 [54] | n/a (background removal ~5–6 + login, est.) | /features/* landing pages (unverified) | **~946M** (Similarweb via DemandSage, Sep 2026) [57] |
| Stirling PDF | 50–60+ [58][59] | 1,000 credits/mo free (hosted) [58] | Self-hosted server or desktop app (**not in the browser**) | None described | Desktop + Docker | 40+ languages; Malay not confirmed [59] | Team $99/mo for 100 users [58] | ~3–4 (est.) | GitHub- and docs-centred | 97k GitHub stars; web traffic not found [59] |
| Squoosh | 1 (image compress) | None | **In the browser** (uses Google Analytics) [60] | None | PWA | EN (unverified) | Free (Apache-2.0) | n/a / n/a / 2–3 (est.) | Single-page app; almost no SEO surface | ~1.9M (HypeStat est., undated) [61] |
| Malay pages: iLovePDF /ms, Smallpdf /ms-MY, Adobe /my_ms | Full tool sets [26][27][28] | As their parent sites | Upload | As parent sites | As parent sites | **Malaysian Malay**; some machine-sounding strings | As parent sites | As parent sites | Translated slugs (e.g. /ms-MY/peringkas-pdf); Smallpdf and Adobe have 8–10-question Malay FAQs; **no KB-size or gov-portal pages** [27][28] | MY share not found |
| StashAway salary calculator | 1 | Free | Calculation not inspected | None | n/a | **EN only** | Free (lead generation) | n/a | No FAQ; "Known limitations / Official sources" blocks; tables dated 18 Aug 2026 [76] | Not found |
| Talenox | 1 (EPF/SOCSO/EIS/PCB) | Free | Not checked | None | n/a (HR SaaS) | Not checked | Free page (SaaS funnel) | n/a | "2026"-dated; Resident / Non-Resident / REP / Knowledge Worker modes [77] | Not found |
| calculatortools.pages.dev / Kalkulatorapp | 7 calculators (EPF, tax, Zakat, car/home loan, stamp duty, salary) [78] | Free | Not checked | None | n/a | **EN only** | Free | n/a | "Rates current · 2026"; 5-question FAQ; YA2025 brackets [78][79] | Not found |
| LHDN e-PCB Plus | PCB Calculator 2026 + YA2025 e-Calculator [80] | Free | Not checked (official) | None | Downloadable e-Calculator | Not checked | Free | n/a | Official reference, not built for SEO | Not found |
| Small "salary calculator Malaysia" sites (hrwork, gajicalculator, kirasmart, herepay, pcb-calculator.my…) | 1–5 each | Free | Mixed; gajijelas runs in the browser | None | n/a | Mostly EN; a few **Malay PCB pages** [84] | Free | n/a | Year-stamped titles ("…2026"); net pay on RM5,000 varies RM4,268–4,415 across sites [81][82] | Not found |

**Reading the grid.** Nhako leads on privacy, caps and taps, and ties the giants on Malay. It trails on tool breadth (PDF24 has ~120 tools, Convertio ~9.4k format pages), on native apps, on AI breadth (TinyWow, Canva) and, most of all, on traffic and URL count. Its 150 URLs compare with **1,415** for iLovePDF, **5,248** for Smallpdf and **159,083** for Convertio [14][16][38].

## 4. Feature gap table

Constraints applied: everything must run on the device. **RMBG-1.4/2.0 are CC BY-NC 4.0** and need a commercial agreement with BRIA [62][63]. **@imgly/background-removal-js is AGPL-3.0**, and a third-party README lists the ISNet weights it ships as AGPL [64][65]. The permissive options are BiRefNet (MIT) and MODNet (Apache-2.0), per a third-party README; confirm on the official repos [65].

| # | Gap | Rival(s) with it | On-device approach / licence note | Effort | Impact |
|---|---|---|---|---|---|
| G1 | Task-level analytics (run, success, error, download, time-to-result) | All the major sites run full analytics (e.g. GTM on iLovePDF) | Cookieless custom events. Vercel custom events may need a paid plan (unverified); alternatives are a self-hosted counter or the existing Supabase insert table. | S | High |
| G2 | **Licence-clean background removal plus remove.bg-alternative pages** | remove.bg (closing), Canva Pro, TinyWow [46][54][39] | Nhako uses ISNet + ormbg. **Audit where the ISNet weights come from**: if they are the imgly ISNet, they are AGPL [65]. Swap to BiRefNet-lite (MIT, ~109 MB, ~5.3 s on an M-series laptop) or MODNet (12 MB) as needed [65]. Process at ~1024 px and upscale the mask, so there is **no 0.25 MP cap**. | S–M | High |
| G3 | Government-portal and KB-size landing pages beyond the current 15 | Small sites: gorillapdf (100/200/300/500 KB), shrinkpdf.fyi (LHDN/EPF) [73][74]; giants have none [14][16] | Reuse existing engines. SPA MyResume needs **JPG/PNG under 1 MB, no PDF** [68][69]; SPP 300 KB (unverified) [70]; HRMIS 1–2 MB [71]; MyOnline Pasport photo 100–300 KB (sources conflict) [72] | S | High |
| G4 | Foreign-worker EPF (2%/2% from Oct 2025), SKBBK opt-in/out toggle, "rates checked" date, separate PCB / EPF (75/15/10 accounts) / YA2025 income-tax pages | Talenox (resident modes) [77], StashAway (bonus mode, voluntary Lindung) [76], Kalkulatorapp (EPF/tax/Zakat) [78], Malay PCB sites [84] | Pure JS. StashAway lacks a foreign-worker mode [76]. Nhako's current handling of foreign workers is unverified. | M | High |
| G5 | Format-pair converter pages (webp→jpg, png→jpg, heic→pdf, avif→jpg, jpg→png…) | Convertio, PDF24, CloudConvert, Smallpdf, TinyWow [38][30][16] | Existing Convert image, HEIC and JPG-to-PDF engines. Needs unique copy on each page to avoid "crawled, not indexed". | S | Med |
| G6 | Fill PDF forms / add text and annotations | iLovePDF, Smallpdf, Adobe, PDF24 [14][20] | pdf-lib AcroForm fill + text overlay (M). True editing of existing text is L. | M (fill/add) / L (edit) | High |
| G7 | True redaction (removes content, not just covers it) | iLovePDF, PDF24, Adobe, Stirling [14][20][59] | Rasterise the page and burn in boxes (simple, lossy) or edit content streams (L). This is a strong privacy-pitch fit for IC numbers and payslips. | M | Med–High |
| G8 | Native app presence: Android TWA, `share_target`, `file_handlers` | iLovePDF, Smallpdf, CloudConvert, Adobe [13][15][93] | Wrap the PWA; already planned. Lets users "share to Nhako" from WhatsApp or Files. | S–M | Med |
| G9 | Per-university CGPA pages (UiTM, UKM, USM…) | calculatormalaysia, calculategrades, gpawise [90] | Grade-table presets on the existing CGPA engine. Scales conflict between sites, so verify each against official handbooks. | S | Med |
| G10 | Video tools: convert, trim, video→GIF, mute | TinyWow (59 video URLs) [40], CloudConvert | ffmpeg.wasm and mediabunny are already loaded | S–M | Med |
| G11 | PDF to Excel (tables) | iLovePDF, Smallpdf, Adobe | pdf.js text positions + table heuristics; quality risk | M–L | Med |
| G12 | Lighter first run on low-end Android (smaller models, WASM fallback, size warnings) | Rivals do the work on servers, so their users avoid this cost | MODNet 12 MB, quantised models, Cache API. Mid-range phones are likely 3–10× slower than the benchmarks (est.) [65] | M | Med |
| G13 | PaddleOCR for phone photos and receipts | n/a (accuracy upgrade) | ~12.7 MB of models + ORT Web; beats Tesseract on photos [67] | M | Low–Med |
| G14 | AI summarize / chat / translate PDF | iLovePDF (paid), Smallpdf (limited free), Adobe (Studio) [13][15][23] | An on-device LLM via WebGPU is feasible in principle, but model size, phone RAM and **model licences were not researched** | L | Med (it is a paywall everywhere, but heavy) |
| G15 | Photo restore, object eraser, upscaler | TinyWow, Canva [39][54] | Needs MIT/Apache models; licences not researched | M–L | Low–Med |
| G16 | PDF/A, HTML→PDF, compare PDF | iLovePDF, Adobe [14] | qpdf/pdf.js partial; HTML→PDF is hard client-side | M | Low |
| G17 | Breadth of locales (25–43) | iLovePDF, Smallpdf, PDF24 [14][16][30] | Adding Indonesian is the cheapest large-market add (est.); it is off-strategy for MY | M | Low (for the MY focus) |

## 5. Top 10 recommended additions (ranked)

| Rank | Build | Why (evidence) | Effort | New URLs (EN+MS) |
|---|---|---|---|---|
| 1 | **Measurement layer**: events for tool_open, file_added, run_ok, run_error, download and time-to-result; GSC verification with the sitemap submitted; accurate `<lastmod>` | No KPI in §6 can be measured without it. Google uses lastmod only when it is "consistently and verifiably accurate" [6]. Indexing takes "a few weeks" [7]. | S | 0 |
| 2 | **remove.bg-alternative push**: "Remove background free, no upload, full resolution" (EN) and "Buang latar belakang gambar percuma" (MS), plus a "passport photo white background" cross-link. First audit the ISNet weight licence and move to BiRefNet-lite/MODNet if needed. | remove.bg reportedly closes **1 Dec 2026** [46]–[49]. Canva gates the background remover behind Pro [55]. remove.bg has ~20M visits/mo to redistribute (est. from [52]). Licence risk: RMBG is NC, imgly is AGPL [62]–[65]. | S–M | +4 |
| 3 | **Malaysian portal pages**: SPA MyResume (image <1 MB + "PDF to JPG untuk SPA"), SPP 300 KB, HRMIS sijil, MyOnline Pasport photo, LHDN/KWSP upload, plus `/pdf/compress/300kb` and `/image/compress/300kb` | The giants have no KB or portal pages [14][16]. Small Malay blogs and niche sites rank for these queries [74][75]. A common mistake is assuming SPA accepts PDF; MyResume certificates must be JPG/PNG [68]. | S | +16 (8×2) |
| 4 | **Payroll suite 2026**: foreign-worker mode, SKBBK toggle, bonus, "rates last checked" with official-source block; new pages for PCB, EPF/KWSP (75/15/10), and YA2025 income tax | Most competitors are EN-only; Malay PCB pages are few [84]. StashAway has no foreign-worker mode or FAQ [76]. Rules changed in Oct 2025 and Jun 2026 [85][87]. Budget 2027 refresh window [83]. | M | +6 |
| 5 | **Format-pair converter pages** (~8 pairs: webp-jpg, png-jpg, jpg-png, heic-pdf, avif-jpg, png-pdf, jpg-webp, pdf-png) | This is the programmatic pattern that drives Convertio, PDF24 and Smallpdf [38][30][16]. The engines already exist. | S | +16 |
| 6 | **Fill and sign PDF forms / add text** | Offered by all the giants [14][20]. Common MY form tasks; the pages would cross-link with Sign PDF. | M | +2 |
| 7 | **True redact PDF** | Offered by iLovePDF, PDF24, Adobe and Stirling [14][59]. It is the clearest demonstration of the no-upload privacy pitch (IC numbers, salary slips). | M | +2 |
| 8 | **Android TWA + `share_target` / `file_handlers`** | Rivals have apps, and iLovePDF gates its apps behind Premium [13]. Already on Nhako's roadmap. Sharing a file in from WhatsApp cuts taps. | S–M | 0 |
| 9 | **Per-university CGPA pages** (UiTM, UKM, USM, UPM, UTM, UiTM foundation) | The SERP is full of per-university pages [90]. The engine already exists. | S | +12 |
| 10 | **Video tools**: convert video, trim, video to GIF | TinyWow has 59 video URLs [40]. Reuses ffmpeg.wasm and mediabunny. | S–M | +6 |

Total new indexable URLs ≈ **64**, giving ≈ **214** sitemap URLs (est.). Keep FAQPage markup as context only; do not count on FAQ or HowTo rich results [5].

## 6. Realistic 90-day KPIs

### Index coverage and traffic

| KPI | Now | Day-90 target | Basis |
|---|---|---|---|
| Sitemap URLs | 150 | ~214 after the §5 additions | §5 |
| GSC "Indexed" | Unknown (no GSC access) | **40–70%** of URLs: ~60–105 of 150, or ~85–150 of ~214. EN tool pages ≥80%; presets and /ms lower. | "A few weeks" to index [7]; studies found 10–29% of new pages never indexed (vendor and small-sample studies; see baseline notes) |
| GSC impressions (cumulative, 90 days) | Unknown | **2K–20K** (est.) | Young-site anecdotes: 27K impressions in 90 days [96]. Impressions rise before clicks. |
| GSC clicks (cumulative) | Unknown | **20–200** (est.) | Average position mostly above 10, where CTR is ~1% (AWR ~0.8% at #10, per baseline notes) |
| Keywords in top 10 | Unknown | **5–15** long-tail EN/MS terms | Only 1.7–6.1% of new pages reach the top 10 within a year, but 40.8% of those that do get there within a month; low-volume terms rank faster [8] |
| Lighthouse (mobile PSI, tool pages) | Self-reported 100 (settings not stated) | Performance **≥90**, A11y/BP/SEO ≥95. Field LCP **≤2.5 s** at p75 | 90+ = "good" [11]; LCP threshold [12] |
| Task success in ≤3 in-page taps (merge, compress PDF, compress image, remove background, salary) | Taps already met: 3/2/2. Success rate unmeasured. | **≥90%** in a 5–10 person moderated test (Adjusted Wald CI); field run_ok/run_start ≥90% | Median benchmark 78% [10]. The "3-click rule" itself has no evidence behind it [9], so report time-on-task too. |
| Median time-to-result, 10 MB PDF compress on a mid-range Android | Not measured | Baseline it in week 2, then cut it by 20% (est.) | Gap in the notes |

### Keyword targets (Malaysia)

**No Malaysian search-volume data was available.** The only volume figure found is global ("compress pdf" ~1.6M/mo, Apr 2025) [88]. Pull Google Keyword Planner (location: Malaysia, EN + MS) before fixing targets. Position bands are 90-day estimates.

| # | Keyword | Lang | Target page | Who shows up now | 90-day band | Rationale |
|---|---|---|---|---|---|---|
| 1 | mampatkan pdf | MS | /ms/pdf/compress | iLovePDF, Smallpdf, Adobe [26]–[28] | 21–50 | Generic head term owned by the giants |
| 2 | kecilkan saiz pdf | MS | /ms/pdf/compress | Adobe, Smallpdf, gorillapdf, xtra.com.my [74][75] | 11–30 | Blogs rank here, so it is beatable |
| 3 | gabung pdf | MS | /ms/pdf/merge | iLovePDF [26] | 21–50 | Head term |
| 4 | tukar pdf ke word | MS | /ms/pdf/to-word | iLovePDF, Adobe | 21–50 | Head term; Nhako's converter loses tables and images |
| 5 | compress pdf to 200kb | EN | /pdf/compress/200kb | gorillapdf presets [74] | 8–20 | An exact-match page already exists |
| 6 | kecilkan pdf 200kb | MS | /ms/pdf/compress/200kb | Malay blogs | 5–15 | Exact-match Malay page; thin competition |
| 7 | compress gambar bawah 1mb | MS | /ms/image/compress/1mb | Few | 3–10 | Driven by SPA rules [68] |
| 8 | saiz gambar myresume spa | MS | SPA portal page (new) + spa-myresume preset | Few; SPA's own guides | 3–10 | The preset already exists; add a portal page |
| 9 | tukar pdf ke jpg untuk spa | MS | SPA page → /ms/pdf/to-image | Not observed | 1–10 | Unmet intent (inference) |
| 10 | malaysia passport photo size | EN | /image/passport-photo (Malaysia preset) | photoaid, visafoto, EMGS checker [91][92] | 11–30 | Global photo sites are strong |
| 11 | gambar passport saiz malaysia | MS | /ms/image/passport-photo | Same as above | 5–20 | Malay version is thinner |
| 12 | compress pdf for lhdn / kwsp | EN | Portal page (new) | shrinkpdf.fyi [73] | 5–20 | One niche competitor |
| 13 | remove background free no upload | EN | /image/remove-background | remove.bg (closing), Canva | 11–40 | Rankings will move after 1 Dec [46] |
| 14 | buang latar belakang gambar | MS | /ms/image/remove-background | remove.bg /ms (unverified), Canva | 5–20 | Malay page with no paywall |
| 15 | salary calculator malaysia 2026 | EN | /calc/take-home-pay | 10+ niche sites, StashAway [76][81] | 11–30 | Crowded; year-stamp the title |
| 16 | kalkulator gaji bersih | MS | /ms/calc/take-home-pay | gajicalculator, herepay | 5–20 | Few Malay pages |
| 17 | kalkulator pcb 2026 | MS | PCB page (new) | herepay, pcb-calculator.my, mycalculator.my [84] | 5–20 | Several Malay rivals already |
| 18 | epf foreign worker 2% calculator | EN | Salary page, foreign-worker mode | epf-calculator.my | 3–10 | New rule; few tools handle it [87] |
| 19 | lindung 24 jam kadar potongan | MS | Salary page / SKBBK explainer | majikan.my, maukerja | 5–15 | Rules in flux; freshness wins |
| 20 | cgpa calculator uitm | EN | /calc/cgpa/uitm (new) | calculatormalaysia, calculategrades, gpawise [90] | 11–30 | Established per-university pages |

### Prerequisites for measuring any of this

1. Verify GSC (Domain property) and submit the sitemap index. Request indexing for about 10 key EN URLs in week 1.
2. Add custom events (Rec. #1) with an anonymous, cookieless design that is consistent with the privacy claim. Update the privacy page.
3. Add lastmod generated from content changes.
4. Run PSI manually (mobile, 3 runs, report the median) for Nhako, iLovePDF and Smallpdf. The API quota failed during research.
5. Record a GSC baseline on day 0 and track separately by page type (tool / preset / portal / converter / calc) and locale (EN / MS).

## 7. Risks, open questions and data gaps

| Type | Item |
|---|---|
| **Licence risk** | Nhako's **ISNet** weights: if they come from the imgly package, they are AGPL-3.0 [64][65]. The ormbg licence was not researched. The BiRefNet (MIT) and MODNet (Apache-2.0) licences come from a third-party README; confirm on the official repos before shipping. |
| Privacy-claim risk | The teleprompter's opt-in voice-follow sends audio to Google in Chrome and Edge. Adding analytics events must not weaken the "nothing leaves your device" message; disclose clearly. |
| SEO risk | Near-duplicate preset, portal and converter pages may end up "crawled, not indexed". Each needs unique, task-specific copy (portal rules, worked examples). FAQ rich results are not available to Nhako [5]. |
| Device risk | Model downloads of 45–250 MB on low-end Android. Office to PDF is desktop-only. Malay Whisper WER is 25–41%. |
| Accuracy risk | Payroll figures diverge by ~RM150 on the same RM5,000 input across sites [81][82]. The Lindung 24 Jam status is contested [85][86]. SPP 300 KB and the MyOnline Pasport KB limits are unverified [70][72]. |
| Verification gaps | remove.bg shutdown date not seen on an official page [50]. Adobe free limits conflict [21][22]. Smallpdf's live price and daily cap come only from third parties [18][19]. Convertio limits conflict [35][36]. |
| Data gaps | No Nhako traffic or GSC data. No Malaysia share for any rival. No MY keyword volumes. No rival Lighthouse scores. No device-tested tap counts for rivals. Talenox, LHDN and StashAway processing and languages were only partly checked. No traffic for Malaysian calculator sites. |
| Strategy questions | Can a rebrand keep the "Nhako" equity, given that the domain has little visible brand search today? Should Nhako stay MY-first (EN+MS) or add Indonesian, a cheap and large adjacent market where PDF24 and Convertio offer Indonesian but not Malay? Monetisation: all rivals fund themselves with ads or a Pro tier, and Nhako's model is unstated. |

## 8. Sources

1. https://tools.nhako.com/
2. https://tools.nhako.com/sitemap-0.xml
3. https://tools.nhako.com/ms/pdf/compress/500kb
4. https://github.com/kimzam30/Nhako-tools
5. https://developers.google.com/search/blog/2023/08/howto-faq-changes
6. https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
7. https://developers.google.com/search/docs/fundamentals/get-on-google
8. https://ahrefs.com/blog/how-long-does-it-take-to-rank/
9. https://www.nngroup.com/articles/3-click-rule/
10. https://measuringu.com/task-completion/
11. https://www.debugbear.com/docs/metrics/lighthouse-performance
12. https://support.google.com/webmasters/answer/9205520?hl=en
13. https://www.ilovepdf.com/pricing
14. https://www.ilovepdf.com/sitemap.xml
15. https://smallpdf.com/pricing
16. https://smallpdf.com/sitemap.xml
17. https://smallpdf.com/compress-pdf
18. https://exactpdf.com/blog/smallpdf-free-limits-2026
19. https://toolradar.com/tools/smallpdf/pricing
20. https://www.adobe.com/acrobat/online/compress-pdf.html
21. https://helpx.adobe.com/document-cloud/faq/try-acrobat-online-services.html
22. https://startuptalky.com/adobe-acrobat-online-free/
23. https://www.adobe.com/acrobat/pricing.html
24. https://www.semrush.com/website/ilovepdf.com/overview/
25. https://www.semrush.com/website/smallpdf.com/overview/
26. https://www.ilovepdf.com/ms
27. https://smallpdf.com/ms-MY/compress-pdf
28. https://www.adobe.com/my_ms/acrobat/online/compress-pdf.html
29. https://tools.pdf24.org/ms/
30. https://tools.pdf24.org/sitemap.xml
31. https://tools.pdf24.org/en/faq
32. https://tools.pdf24.org/en/merge-pdf
33. https://tools.pdf24.org/en/compress-images
34. https://cloudconvert.com/pricing
35. https://support.convertio.co/hc/en-us/articles/360004386774-Free-tier-limit-for-file-conversions
36. https://convertio.co/terms/
37. https://convertio.co/pricing/
38. https://convertio.co/sitemap.xml
39. https://tinywow.com/pricing
40. https://tinywow.com/sitemap.xml
41. https://gptzero.me/news/tinywow-ai-review
42. https://www.similarweb.com/website/pdf24.org/
43. https://www.similarweb.com/website/cloudconvert.com/
44. https://www.similarweb.com/website/convertio.co/
45. https://www.similarweb.com/website/tinywow.com/
46. https://www.backgroundless.io/blog/remove-bg-shutting-down
47. https://www.designkit.com/blog/remove-bg-shutting-down-user-reactions
48. https://ai.nero.com/blog/remove-bg-is-moving-to-canva-what-changes-and-what-to-use-instead/
49. https://www.androbranch.in/post/remove-bg-website-to-shut-down-in-december-2026-as-background-removal-moves-to-canva
50. https://www.remove.bg/faq
51. https://www.remove.bg/help/a/what-are-image-credits
52. https://www.similarweb.com/website/remove.bg/
53. https://www.semrush.com/website/remove.bg/overview/
54. https://www.canva.com/pricing/
55. https://www.pixelbin.io/blog/how-to-remove-background-in-canva
56. https://www.canva.dev/docs/extensions/reference/supported-locales
57. https://www.demandsage.com/canva-statistics/
58. https://www.stirling.com/pricing
59. https://github.com/Stirling-Tools/Stirling-PDF
60. https://github.com/GoogleChromeLabs/squoosh
61. https://hypestat.com/info/squoosh.app
62. https://huggingface.co/briaai/RMBG-1.4
63. https://huggingface.co/briaai/RMBG-2.0
64. https://github.com/imgly/background-removal-js
65. https://github.com/AkaraChen/nuki
66. https://github.com/naptha/tesseract.js
67. https://github.com/brycewalls/paper-trail/issues/101
68. https://myresume.spa.gov.my/panduan/PANDUAN_GAMBAR.pdf
69. https://myresume.spa.gov.my/login
70. https://myspp.spp.gov.my/myspp/upload_doc/manual_pengguna_permohonanOkt2025.pdf
71. https://esumber.my/cara-upload-sijil-hrmis/
72. https://visareadynow.com/blog/malaysia-passport-photo-requirements-size-specifications
73. https://shrinkpdf.fyi/guides/en-06-malaysia
74. https://gorillapdf.com/compress-pdf
75. https://www.xtra.com.my/cara-mengecilkan-saiz-fail-pdf/
76. https://www.stashaway.my/salary-calculator
77. https://www.talenox.com.my/epf-calculator/
78. https://calculatortools.pages.dev/epf-calculator
79. https://kalkulatorapp.com/income-tax-calculator
80. https://calcpcbplus.hasil.gov.my/HITS_CE/MainScreen
81. https://hrwork.my/calculator/salary
82. https://www.kirasmart.my/salary-calculator-malaysia
83. https://www.havahr.com/pcb-calculator
84. https://www.herepay.org/kalkulator-pcb/
85. https://www.perkeso.gov.my/images/lindung/lindung-24-jam/130726-FAQ_LINDUNG_24_JAM.pdf
86. https://www.maukerja.my/career-advice/blog/ms/34168/lindung-24-jam-perkeso-tidak-lagi-mandatori
87. https://qne.cloud/my/epf-contribution-rate-malaysia-guide-for-employers/
88. https://ahrefs.com/websites/compress2go.com
89. https://media.bigdomain.my/seo/how-much-keyword-search-volume-is-easier-to-rank-for-small-business-in-malaysia/
90. https://calculatormalaysia.com/cgpa/cgpa-calculator-uitm/
91. https://photoaid.com/malaysian-passport-photo
92. https://visa.educationmalaysia.gov.my/guidelines/online-photo-checker
93. https://apps.apple.com/ml/app/cloudconvert/id842077384
94. https://www.similarweb.com/website/ilovepdf.com/
95. https://dev.to/hafizwaleedahmed5/seo-case-study-640-clicks-and-405k-impressions-from-a-calculator-website-real-search-console-2p6i
96. https://www.sanderdesnaijer.com/blog/from-zero-to-27k-impressions-seo
97. https://www.digital-science.com/press-releases/digital-science-acquires-jenni-ai/
98. https://tinywow.com/about
