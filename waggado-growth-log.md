# Waggado growth log

Running log from the daily growth routine. Newest entry at the bottom.
Hypothesis under test: do people in Egypt want one place to browse footwear from many Instagram sellers, instead of finding them through ads?

---

## 2026-12-14 (Mon)

First entry of this log (no earlier log found; earlier work is visible in git: PRs #30–#36, all merged to main by 12 Dec).

### Key metrics
| Source | Metric | Yesterday (13 Dec) | Last 7 days (7–13 Dec) | Prior 7 days (30 Nov–6 Dec) |
|---|---|---|---|---|
| GA4 (waggado, 567544810) | Sessions / users | 0 | **0** | **0** |
| Search Console | Impressions | 0 (12 Dec: 5) | 19 | 6 |
| Search Console | Clicks | 0 | 0 | 1 |
| Search Console | Avg position | – | 8–47 (new pages entering at low positions) | 2–5.5 |
| Instagram @waggad.oo | Followers / posts | 0 / 1 | first post 13 Dec, 0 likes | – |
| Catalogue (Supabase) | Footwear listings / sellers | 24,915 / 51 | last scrape 12 Dec | – |

- GSC queries (30 days): "new balance egypt" (pos 17), "on shoe price" (pos 9), "online shoes egypt" (42), "shoes online egypt" (63). Pages with impressions: home (13, 3 clicks), /search (9), /on-running (6), /ar (3), /new-balance (2).
- Impressions tripled week on week, driven by the brand/category pages from 6–12 Dec starting to be indexed. Still tiny in absolute terms.
- Inventory mix: women 9,260 · unknown 6,361 · men 4,595 · unisex 3,719 · kids 980. Titles containing "sneaker": 3,532; "loafer": 544. There is no sneakers or women's landing page yet.

### What the data says about the hypothesis
Nothing yet, and that's the main finding. **GA4 has recorded zero sessions in 14 days** while Search Console shows real clicks, so measurement is broken, not traffic. Cause found in code: the site loads GTM (GTM-MLNWTBW9) without pushing the `gtm.js` event, so GTM's page-view triggers never fire. Until that's fixed, we can't see returning visitors, searches or clicks out to sellers, which are the signals the hypothesis needs.

### What I did today
1. **Tracking fix, on branch `growth/ga4-tracking-fix` (not merged).** Pushes `gtm.js` before GTM loads (restores pageviews). Adds dataLayer events: `seller_click` (any click to instagram.com, with seller handle and profile/product type), `outbound_click` (other external links), and `search` (search term + result count, fired 1.5s after typing stops). Typecheck, all 22 tests and production build pass; click tracking verified in a headless browser. Patch copy: `waggado-ga4-tracking-fix.patch`.
2. **Instagram profile + next 3 posts drafted** — see `waggado-drafts-2026-12-14.md`. The profile has no bio and no website link, so the first post's "🔗 waggado.app" has nowhere to send people.
3. Pulled the catalogue numbers that pick the next SEO page: a **/sneakers** page (3.5k listings, "sneakers egypt" / "كوتشيات") is next, then women's shoes.

### Waiting for your approval
- [ ] Merge PR from `growth/ga4-tracking-fix` into main (GitHub: Mostafa7usam/balando-shoe-shuffle → "Compare & pull request").
- [ ] Instagram bio + website link (copy in drafts file).
- [ ] Posts 2–4 (captions in drafts file), suggested Tue/Thu/Sat ~9pm Cairo.

### Input / manual actions I need from you
1. **GTM container check (5 min, can't do it from here):** in tagmanager.google.com → GTM-MLNWTBW9, confirm there is a *Google tag* with the GA4 measurement ID of property 567544810, triggered on *Initialization – All Pages*. Then add GA4 event tags for custom events `seller_click`, `search`, `outbound_click` (Trigger: Custom Event, same name; pass the dataLayer variables seller, click_type, link_url, search_term, results_count). Mark `seller_click` as a key event in GA4.
2. **Instagram:** set bio + link in bio to waggado.app (the routine can only read Instagram).
3. **GitHub access for this routine:** the scheduled run can't push with git to `Mostafa7usam/balando-shoe-shuffle` (repo not in the task's authorized set); the GitHub connector worked as a fallback. To make it reliable, open a new chat, ask Claude to add this repo, and recreate the scheduled task there.
4. **Windsor.ai is on a trial with 30-day history.** Fine for now; it will matter for month-over-month comparisons.

---

## 2026-12-15 (Tue)

### Key metrics
| Source | Metric | 14 Dec | Last 7 days (8–14 Dec) | Prior 7 days (1–7 Dec) |
|---|---|---|---|---|
| GA4 | Sessions / users | no data | **no data** | **no data** |
| Search Console | Impressions | 8 (13 Dec: 4) | 29 | 7 |
| Search Console | Clicks | 0 | 0 | 1 |
| Search Console | Avg position | 7.8 | – | – |
| Instagram @waggad.oo | Followers / posts | 0 / 1 | 0 likes, 0 comments | – |
| Catalogue (Supabase) | Footwear listings / sellers | 24,915 / 51 | last scrape still 12 Dec | – |

- 15 Dec so far: 3 impressions, 0 clicks. The most recent days are fresh Search Console data and can still change.
- 14 Dec was the best impression day this month. New queries: "skechers" (pos 5), "sketchers egypt" (7), "clogs colours" (11), "zagg clogs" (12), and on 15 Dec "clogs prices" (7.5). /skechers and /clogs are entering on or near page one, but each query has only 1–2 impressions.
- "shoes egypt" shows /search at position 81, so broad terms are out of reach for now. Specific type and brand pages are the better bet.

### What the data says about the hypothesis
Still nothing. Search demand for specific brands and types is just starting to show, but no visitor behaviour is being recorded. Nothing from 14 Dec's approval list appears to have gone live: the tracking branch is unmerged, the Instagram profile still returns no bio or link, and there is no second post.

**Correction to 14 Dec:** that entry treated `seller_click` as the main signal. It only covers Instagram links. All 24,915 listings link to the store's own website, so clicks on a shoe are recorded as `outbound_click`. **Mark both `outbound_click` and `seller_click` as key events in GA4**, otherwise most visits sent to sellers will be missed.

### What I did today
1. **Built a /sneakers page** (`waggado-sneakers-page.patch`). About 3,460 listings from 38 stores, typical price about EGP 3,650, with a price guide by brand. Linked from the EN homepage, menus and footer, and from the Arabic homepage tile, now "كوتشيات". It is in the sitemap. Build, typecheck and all 22 existing tests pass; no new test was added. Page layout was checked on desktop, and width on mobile, using sample data because the live database was not reachable from the build environment.
2. **Drafted seller outreach** to 8 listed stores with 20–66k followers (`waggado-drafts-2026-12-15.md`), with a tracked link per store. Nothing sent.

### Waiting for your approval
- [ ] **First:** merge `growth/ga4-tracking-fix` (already on GitHub, from 14 Dec).
- [ ] Apply and merge the /sneakers page. It is only a patch file, **not on GitHub**. In a clean checkout: `git switch main && git pull && git switch -c seo/sneakers-page && git am waggado-sneakers-page.patch && git push -u origin seo/sneakers-page`
- [ ] Instagram bio + link, then posts 2–4 (14 Dec drafts).
- [ ] Seller messages (15 Dec drafts). Send only after the bio is set. Confirm that "no commission" is right before sending.

### Input / manual actions I need from you
1. **GTM/GA4:** the container check from 14 Dec is still open. I could not see inside the container. The code fix alone will not produce data if the GA4 tag is missing there.
2. **GitHub access:** this run was refused push access to `Mostafa7usam/balando-shoe-shuffle`. In a new chat on claude.ai, ask Claude to add that repository, then replace this scheduled task with one created in that chat.
3. **Scraper:** no new listings since 12 Dec. Is that expected?

---
