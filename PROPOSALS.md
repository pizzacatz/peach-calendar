# Proposals and findings

From Yido, 2026-12-12. Based on `main` at `072312b` (after PR #3 merged). Nothing here is implemented yet. It's for review: agree, push back, or pick what to build.

Sections:

1. [Decisions](#1-decisions)
2. [Personalization: the calendar builds itself](#2-personalization-the-calendar-builds-itself)
3. [Findings from testing PR #3 live](#3-findings-from-testing-pr-3-live)
4. [Proposed pipeline changes](#4-proposed-pipeline-changes)
5. [Luma and Meetup](#5-luma-and-meetup)
6. [Other ideas](#6-other-ideas)
7. [Status compared with `main`](#7-status-compared-with-main)

---

## 1. Decisions

| Decision | Notes |
|---|---|
| **The calendar builds itself from the user's existing information**, through their AI assistant | No questions asked when that information is available. See section 2 |
| **The first-visit interests dialog stays, as the fallback** | It appears only when there is no profile from the user's assistant |
| **Civic events can be hidden** | Civic content is the hackathon track's focus, but most of the app is community building and event finding. Current behavior (unchecking Local Government hides civic events) is fine |
| **Duplicate civic events combine their details** instead of keeping one copy's | See 4.2 |
| **Add Luma and Meetup events** | See section 5 |

## 2. Personalization: the calendar builds itself

**Principle:** onboarding walkthroughs are the worst part of a new website. When the user's assistant has already shared what it knows, Peach Cal shows a calendar built for them, with no dialog and no "confirm your interests". Users only touch settings when they deliberately want to change something.

**Constraint:** as far as we could find, no assistant (Claude, ChatGPT, etc.) offers an API for a website to read a user's memory. The assistant has to come to Peach Cal instead, through an MCP connector. This replaces the "feasibility unconfirmed" note on feature #12 in `PEACH_CAL.md`.

**Flow:**

1. The user asks their assistant something like "what's happening in Atlanta this week that I'd care about?"
2. The assistant calls Peach Cal's MCP server with a short profile: neighborhood, interest topics, general availability. Structured fields only, never conversation text.
3. Peach Cal returns relevant events and a personal link.
4. Opening the link loads Peach Cal already personalized. No pairing code, no confirmation.

**What a new visitor sees:**

- Arriving from their assistant: a calendar already built for them.
- Arriving directly, with no profile: the existing interests dialog (`public/app.js:391`).

**Supporting pieces:**

- **Ranking:** one Claude call ranks upcoming events against the profile and writes a short "why this is for you" line for each. Civic events near the user, or on topics they care about, rise to the top.
- **Learning from use (optional):** events opened, categories browsed and searches, stored in the browser only.
- **Transparency without friction:** a small "Personalized for you" link shows what Peach Cal knows. It's viewable at any time but never needs approval. This fits the privacy rules in `PEACH_CAL.md`: starting from the assistant is the opt-in.
- **MCP tools:** `search_events`, `civic_this_week`, and a profile tool that returns the personal link.
- **Hosting:** assistant connectors can't reach `localhost`. The demo needs a public HTTPS address, through a tunnel such as `cloudflared` or a small deployment.

## 3. Findings from testing PR #3 live

PR #3 merged before these were posted. Tests used a real Tavily key; no Anthropic calls were made.

**Local checks passed:** syntax, server start, sample civic details, and the `cleanCivic` / `validateEvent` safeguards with made-up inputs. A real agenda link is kept, a made-up one is dropped, and non-civic events have civic details removed.

**Three of the six `civicSites` block automated access.** Direct requests with a browser user agent:

| Site | Result |
|---|---|
| `citycouncil.atlantaga.gov` | **403 Access Denied** (bot protection) |
| `www.atlantaga.gov` | **403** |
| `www.decaturga.com` | **403** |
| `www.fultoncountyga.gov` | 200 |
| `www.dekalbcountyga.gov` | 200 |
| `www.brookhavenga.gov` | 200 |

**Effect on the pipeline**, from one live crawl of `citycouncil.atlantaga.gov` using the app's own settings:

- Tavily `crawl` found 8 real meeting URLs, such as `Citizens/Detail_Meeting.aspx?ID=4278`, but `raw_content` was `null` for every page. Claude would receive no text.
- Tavily `extract` on those URLs failed with "404 page not found" at both `basic` and `advanced` depth.
- Agendas are never read for blocked sites: `cleanCivic` only keeps an agenda link that appears in the page text, and the text is empty.

**But Tavily `search` returns council content.** A search for "Atlanta City Council meeting agenda December 2026" returned `citycouncil.atlantaga.gov` pages with text, apparently from Tavily's own copies, including an agenda page and a page mentioning meetings on December 9 and 15. That's the basis for 4.1.

We should not try to get around the sites' bot protection.

**Small bug:** when the same meeting appears twice (slightly different names give different `eventId`s), the agenda update is applied by exact `id`. `mergeEvents` (`lib/pipeline.js:228`) then keeps one copy's `civic` object whole, so the agenda summary can be lost. 4.2 fixes it.

## 4. Proposed pipeline changes

### 4.1 Search blocked civic sites instead of crawling them

Add a per-site mode to `civicSites`:

```json
{ "name": "Atlanta City Council", "url": "https://citycouncil.atlantaga.gov", "mode": "search" }
```

- `"mode": "crawl"` (default): current behavior.
- `"mode": "search"`: run Tavily `search` with `include_domains: [<site host>]` and civic queries such as "meeting agenda", "public hearing" and "town hall" plus the month, then feed the results to the same Claude step.
- Set `search` for the three blocked sites. The other three keep `crawl` until a live run shows whether it works there.

### 4.2 Combine civic details when merging duplicates

Merge `civic` field by field in `mergeEvents` instead of keeping one copy's:

| Field | Rule |
|---|---|
| `topics` | Unique topics from both, in order. Raise the limit from 4 to about 8 |
| `why` | Both lines, one after the other, if they differ |
| `what`, `participate` | Keep the first non-empty value; keep both if they differ meaningfully |
| `public_comment` | A definite `yes`/`no` beats `unknown`. If one says `yes` and the other `no`, use `unknown` and set the event's verification to `needs_confirmation` |
| `agenda_url` | Keep every link. Changes to `agenda_urls: []`; update `cleanCivic`, the agenda step and `civicDetails` in `app.js` |
| `agenda_read` | `true` if either is true |

### 4.3 Support org-level Anthropic keys

`claudeExtract` (`lib/pipeline.js:94`) only sends `x-api-key`. Keys that aren't scoped to a workspace are rejected with:

> This API key is not scoped to a workspace, so this request must include the anthropic-workspace-id header…

Proposal: if `ANTHROPIC_WORKSPACE_ID` is set in `.env`, send it as the `anthropic-workspace-id` header, and add it to `.env.example`. Alternatively, everyone uses a workspace-scoped key, as already noted in `HACKATHON.md`.

## 5. Luma and Meetup

Neither seems to offer a simple, official way to search a city's events. These findings come mostly from third-party sources, so verify before building on them.

| Source | What we found | Proposal |
|---|---|---|
| **Luma** | No official API for finding events by city. Existing scrapers read Luma's undocumented internal API, which can change without notice and may break its terms. Avoid that | Tavily `search` with `include_domains: ["luma.com", "lu.ma"]` and Atlanta queries ("Atlanta tech meetup", "Atlanta community event", plus the month). Luma event pages are public |
| **Meetup** | Official GraphQL API with event search by location, keyword and date. Meetup describes API access as a Pro (paid) feature; one unofficial guide says free accounts can do basic location search, unconfirmed | Start with Tavily `search` and `include_domains: ["meetup.com"]`. Switch to the official API if someone has Meetup Pro or free-account access is confirmed |

**Implementation:** a `platformSources` list in `config/categories.json` (domains plus queries), searched like categories. Events keep their Luma or Meetup page as the source link. This mostly adds tech and community events, the event-finding side of the app, and adds to Tavily usage for the hackathon.

## 6. Other ideas

- **Elections & Voting** category: registration deadlines, early voting sites and hours, candidate forums.
- **"What was decided" recaps** from posted meeting minutes. This is the exact City Hall Decoded problem area.
- **Cancellation and reschedule checks:** recheck the source page of upcoming civic events on each refresh.
- **Pair civic events with fun ones:** "The NPU meeting is at 7, two blocks from the street festival you opened."

## 7. Status compared with `main`

| Item | On `main` (`072312b`) | Status |
|---|---|---|
| Civic-first layout, civic week strip, plain-language civic cards | Yes (PR #3) | Done |
| Tavily search + crawl + extract | Yes (PR #3) | Done; crawl blocked on 3 of 6 sites (section 3) |
| Civic events can be hidden | Yes | Matches the decision |
| First-visit interests dialog | Always shown on first visit | Keep as the fallback only (section 2) |
| Assistant-built calendar (MCP) | Not started; feature #12 marked "feasibility unconfirmed" | Proposed (section 2) |
| Claude ranking with "why this is for you" | Keyword matches only | Proposed (section 2) |
| Blocked-site search fallback | No | Proposed (4.1) |
| Combined civic details on merge | No; one copy's details are kept | Proposed (4.2) |
| Org-level Anthropic key support | No | Proposed (4.3) |
| Luma and Meetup | No | Proposed (section 5) |
| Elections, recaps, cancellation checks | No | Ideas (section 6) |

`demo` branch (presenter-led demo, no PR yet): doesn't touch `lib/pipeline.js` or `config/categories.json`, so 4.1, 4.2 and section 5 shouldn't conflict with it.
