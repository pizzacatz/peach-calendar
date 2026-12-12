# Peach Cal

> Peach Pass to Fun (and Civic Duty)

A personalized local events calendar for Atlanta. Tavily discovers events across the web; Claude interprets, categorizes, and filters them so each user sees only what they're likely to care about.

---

## Product State

_Update this section as the project moves. Everything below it is the scope._

| Field | Value |
|---|---|
| Version | 0.4 (local prototype, civic-first) |
| Phase | Prototype |
| Last updated | 2026-12-12 |
| Platform | Web application, run locally (`node server.js`, see README.md) |
| Stack | Node.js with no dependencies, plain HTML/CSS/JS, JSON file storage |
| Build status | Runs locally with sample events. Discovery pipeline built and tested against mocked services; not yet run with live API keys. |

### Feature status

Status values: `Not started` · `In design` · `In progress` · `Done` · `Blocked` · `Cut`

| # | MVP feature | Status | Notes |
|---|---|---|---|
| 1 | Web app shell | Done | Local server on localhost:3000 |
| 2 | Atlanta ITP geographic filter | In progress | Enforced by search queries and Claude's judgment; no coordinate check |
| 3 | Five configurable categories | Done | `config/categories.json` |
| 4 | Tavily event discovery | In progress | Built; needs a live run to tune queries |
| 5 | Claude filtering, extraction, categorization | In progress | Built; needs a live run to tune the prompt |
| 6 | Required-field validation (date, start time, etc.) | Done | Invalid events are dropped |
| 7 | Interest-based event selection | Done | Category filter plus highlighted topics |
| 8 | Monthly calendar view (landing screen) | Done | |
| 9 | Day listings and event detail | Done | |
| 10 | Source attribution and verification labels | Done | Sources must be pages that were actually searched |
| 11 | Duplicate detection | Done | Name, date, time, location, organizer; merges source links |
| 12 | Optional Claude integration | Not started | Feasibility unconfirmed; not in the prototype |
| 13 | Manual preference selection | Done | Asked on first visit |
| 14 | Civic site crawl | In progress | Tavily crawl of the sites in `civicSites`; built, needs a live run |
| 15 | Plain-language civic details | In progress | What it is, why it matters, topics, whether you can speak; agendas read with Tavily extract. Built, needs a live run |
| 16 | Civic-first layout | Done | "Your civic week" strip, civic events pinned first in each day, civic marker on calendar days |

### Decision log

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-12 | No account login. Interests are stored in the browser (`localStorage`). | Keeps the app simple to run and avoids handling user data |
| 2026-12-12 | The app runs locally on the user's machine. | Requested for the prototype |
| 2026-12-12 | No external dependencies or build step. | Nothing to install beyond Node.js |
| 2026-12-12 | Sample events are shown until the first real discovery run. | The calendar is usable without API keys |
| 2026-12-12 | Civic events come first: pinned in each day and summarized in a weekly strip. | Hackathon track "City Hall Decoded" (see HACKATHON.md) |

### Blockers and risks

- Claude integration ("Claude Duet") method and capabilities are unconfirmed.
- Discovery quality is unknown until it runs with live Tavily and Anthropic keys.
- Each user needs their own API keys while the app runs locally.

### Next steps

- [ ] Add API keys and run a live discovery; review accuracy of dates, times and categories
- [ ] Tune search queries and the extraction prompt per category
- [ ] Resolve the remaining open decisions below
- [ ] Decide how the app is hosted beyond local use

---

## Problem

Local event information is scattered across government sites, business sites, ticketing platforms, community calendars, and social media. People don't know where to look, and must work out relevance and add events to their calendars by hand.

## Audience

Atlanta residents and visitors, civic participants, tech professionals, volunteers, and people looking for local businesses and community activities.

## Scope

**Geography:** Atlanta ITP (inside I-285), including surrounding municipalities within the perimeter, not just city limits. The system should expand to other areas without a redesign.

**In the MVP**

- Web app with an in-app calendar
- Five event categories
- Tavily discovery, Claude processing
- Personalized event selection
- Source attribution, verification labels, duplicate detection
- Manual preferences; optional Claude integration if feasible

**Out of the MVP**

- Google Calendar sync and external calendar exports
- Advanced social features
- Organization and business dashboards
- Accounts and profiles, following, saving and sharing, notifications

## Categories

| Category | Examples |
|---|---|
| Local Government | Council meetings, public hearings, zoning meetings, town halls |
| Tech Events | Meetups, hackathons, startup events, workshops, conferences |
| Community Events | Neighborhood meetings, festivals, farmers markets, cultural events |
| Volunteering | Volunteer days, cleanups, food banks, charity events |
| Business Openings | Grand openings, ribbon cuttings, new restaurants and retail |

Rules:

- Claude assigns categories.
- Every event has one primary category and may have several.
- Categories are configurable, not hardcoded, with room for subcategories.
- Users can set preferences per category.

Possible later: arts and culture, entertainment, sports, education, recreation, markets.

## Core Experience

**Calendar first.** The monthly calendar is the landing screen and takes up most of it. It shows only events relevant to the user.

- Month view with navigation
- Day indicators, event counts, category markers
- Select a date to see that day's events
- Filtering and search

**Event listing fields:** name, date, start time, end time (if known), location, category, short description, organizer (if known), source attribution, verification status, link to original.

**Possible supporting features:** map view, broader search (venues, organizations, topics), trending events, "why this was recommended".

## Event Pipeline

1. **Discover (Tavily).** Search government sites, event platforms, business sites, museums, community organizations, and public calendars for candidate events in ITP.
2. **Process (Claude).** Decide if it's a real, relevant event; extract and standardize details; categorize; flag duplicates and incomplete or ambiguous data.
3. **Validate.** Check required fields.
4. **Deduplicate.** Match on name similarity, date and time, location, organizer, and source. Merge, keeping all source links.
5. **Personalize.** Match against each user's interests.
6. **Display.** Show on the user's calendar.

## Event Data

**Required to appear on a calendar:** name, date, start time, location, at least one category, source or submission origin.

**Optional:** description, end date and time, organizer, price, registration URL, coordinates, recurrence, verification status, last updated.

The original source URL is always kept.

**Verification status:** Official source · Organizer submitted · Community submitted · Unverified · Needs confirmation

AI-generated details and classifications keep their source references so they can be checked.

## Personalization

**Without Claude (must work):** users pick interests and categories manually.

**With Claude (optional):** Peach Cal uses user-authorized Claude context to infer interests, turn them into event preferences, match and recommend events, and explain recommendations. The proposed integration is called "Claude Duet"; method and capabilities are still to be confirmed.

**Privacy requirements**

- Connecting is opt-in, with explicit authorization for any shared context.
- Users can see what is shared and how it's used.
- No assumed access to private Claude conversations.
- Users can disconnect and manage preferences at any time.

## Principles

Personalized · Centralized · Calendar-first · AI-assisted · Transparent · User-controlled · Extensible

## Open Decisions

| # | Question | Decision | Date |
|---|---|---|---|
| 1 | How do users first tell Peach Cal their interests? | An interests dialog on first visit (categories plus optional topics) | 2026-12-12 |
| 2 | Is Claude integration in the MVP or after the first prototype? | Open. Not in the prototype. | |
| 3 | Who can submit events, and do submissions need approval? | Open. No submissions in the prototype. | |
| 4 | How far ahead should Tavily search? | Provisional: 60 days (`lookaheadDays` in config) | |
| 5 | Include recently opened businesses with no scheduled opening event, given the date and start time requirement? | Open. Currently excluded by validation. | |
| 6 | How often do discovery and calendar updates run? | Provisional: manual, via the Refresh events button | |
| 7 | How is a user identified and their preferences stored without accounts in the MVP? | No accounts. Preferences live in the browser. | 2026-12-12 |

## Success Criteria

- Number of relevant events discovered
- Coverage across all five categories
- Accuracy of dates, times, and categories
- Accuracy of personalized recommendations
- Number of irrelevant events shown
