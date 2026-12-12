# How Peach Cal uses Tavily

Five Tavily skills, each shown as a use case: who it helps, what they see, and what Tavily does behind it.

| Skill | Use case | Status |
|---|---|---|
| **Search** | Finding every event in Atlanta | Built |
| **Monitor** | "This meeting moved" | Concept |
| **List** | Knowing where to look | Concept |
| **Entity** | Who's actually running this? | Concept |
| **Research** | What happened at City Hall | Concept |

---

## 1. Search: finding every event in Atlanta

**Who:** Maya, a Grant Park resident who wants to get more involved but doesn't know where anything is posted.

**What she sees:** one calendar with this week's NPU meeting, a zoning hearing, a Saturday farmers market and a tech meetup. Each one has a plain-language summary and a link to where it came from.

**Behind it:**

- **Search** runs focused queries for each category ("Atlanta public hearing zoning", "Atlanta farmers market", plus the month).
- **Crawl** walks known government sites, such as Fulton County, DeKalb County and Brookhaven, for meeting pages.
- **Search with `include_domains`** reads sites that block crawlers, such as Atlanta City Council, through Tavily's index.
- **Extract** pulls the full text of meeting agendas.
- Claude turns the pages into events, explains civic meetings in plain words, and merges duplicates across sources.

**Why Tavily:** Atlanta's events are spread across dozens of government, community and ticketing sites with no shared feed. Tavily turns them into readable text Claude can work with.

## 2. Monitor: "this meeting moved"

**Who:** Darnell signed up to speak at a public hearing about a rezoning on his street.

**What he sees:** two days before, the event card gets an orange **Rescheduled** label: "Moved from Tue Jan 13 to Thu Jan 15, 6:00 PM. Source page updated Jan 11." If he came through his AI assistant, it tells him too.

**Behind it:**

- Each upcoming civic event's source page is saved as a **baseline snapshot**, with a hash of its content.
- On every refresh, an **extract monitor** re-reads those pages. A changed hash triggers a check of what changed (date, time, location or "cancelled"), and only that is shown.
- A **search monitor** reruns each category's queries with `max_age_hours` set to the refresh interval and surfaces only event pages it hasn't seen before: **"3 new this week."**

**Why it matters:** a missed meeting change is the fastest way to lose someone's trust in civic engagement. Monitoring makes the calendar something you can rely on, not just look through.

## 3. List: knowing where to look

**Who:** the Peach Cal team expanding coverage beyond six government websites.

**What users see:** events from all 25 of Atlanta's Neighborhood Planning Units, plus local Luma calendars and Meetup groups, instead of only the big city and county sites.

**Behind it:**

- **List** builds a deduplicated table of **sources**, not events: "every Atlanta NPU and its meeting page", "Atlanta Meetup groups with events in the last 90 days", "Luma calendars hosting events in Atlanta".
- It searches from several angles (official directories, "list of" pages, names found on pages already read) and merges rows that share a website.
- Each row records its inclusion rule and where it was found. The table becomes the config that Search and Monitor run against.

**Why it matters:** coverage is the product. The NPU next door matters more to a resident than a citywide press release, and List is how Peach Cal finds those hyperlocal sources at scale.

## 4. Entity: who's actually running this?

**Who:** Priya sees "Community Development Committee: Public Hearing" and has no idea whether it's the city, the county or a neighborhood group.

**What she sees:** an **Organizer** panel on the event: "City of Atlanta Council, Community Development / Human Services Committee", with its official website, the council members on it, and where it meets.

**Behind it:**

- **Entity** resolves the organizer name to one specific body. It requires two matching identifiers, such as the name plus an official `.gov` domain, so it doesn't confuse Decatur, GA with Decatur, AL, or two committees with similar names.
- It fills in each field only from authoritative pages (the body's own site, the city's committee roster) and leaves a field blank rather than guess.
- Resolved organizers are reused across events, so "Follow this committee" works later.

**Why it matters:** "who runs this, and do I have a say?" is the first question people have about local government. A verified organizer answers it and makes the event trustworthy.

## 5. Research: what happened at City Hall

**Who:** James couldn't make Monday's council meeting but cares about a proposed bike lane on his commute.

**What he sees:** the next day, the event card shows **"What was decided"**:

- The bike lane ordinance passed 11–3.
- Construction is scheduled for spring.
- Public comment was mostly in favor; local businesses raised parking concerns.

It ends with sources: the minutes, the ordinance page, local news coverage.

**Behind it:**

- After a civic event's date passes, Peach Cal runs **Research** on the meeting with a structured output schema (decisions, votes, next steps, sources).
- Research splits the question into parts (official minutes, legislation record, news coverage), gathers sources for each, and writes a short summary where every claim is cited.
- For big agenda items, the same approach writes a pre-meeting explainer: "What's this rezoning about, and who's for and against it?"

**Why it matters:** this is the City Hall Decoded problem area, "public meetings and what was decided," in one feature. Most residents will never attend, but they can still know what happened and when to show up next time.

---

## How they fit together

```
List      → which sources to watch (NPUs, county sites, Luma, Meetup)
Search    → find upcoming events on those sources
Entity    → identify who runs each event
Monitor   → catch new events, reschedules and cancellations
Research  → explain what was decided afterward
```

Before the meeting, Peach Cal helps you find it and understand it. On the day, it's still accurate. Afterward, you know what happened.
