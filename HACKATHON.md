# Hackathon notes

Peach Cal is being built for a Tavily + Claude **Build Day**. This file collects what we know about the event and how the project maps to it. For product scope, see [PEACH_CAL.md](PEACH_CAL.md).

## Starter kit

Official starter repo: **https://github.com/lakshyaag-tavily/tavily-hackathon-starter**

What it provides:

| Item | What it is |
|---|---|
| `quickstart/claude.py` | Plain Python loop: Claude calling Tavily search and extract tools |
| `langchain-deepagents/` | The same idea on LangChain Deep Agents (script and notebook) |
| `.agents/skills/` | Tavily docs and skill guides for coding agents: search, crawl, map, extract, research, monitor, entity, list, SDK |
| `.mcp.json` | Config for Tavily's hosted MCP server (`https://mcp.tavily.com/mcp`) |
| `IDEAS.md` | The Build Day challenge and tracks |

Peach Cal does not use the starter's Python code; it is a dependency-free Node.js app. The starter is still useful as a reference for the Tavily API and skills.

## The challenge

> Combine Claude's latest model and reasoning with Tavily's real-time web search, extraction, and research capabilities to turn a local problem into a working solution.

Guidance from the starter repo:

- "The best projects stack two or three of the Tavily skills."
- The examples are illustrations, not projects to copy. Pick a track and a problem area and make it your own.

## Tracks

| Track | Challenge area | Listed problem areas |
|---|---|---|
| **1 · City Hall Decoded** | Helping residents deal with local government | Permits and licenses · public meetings and what was decided · knowing who to call · local rules that changed · services people don't know they qualify for |
| **2 · Main Street** | Helping locals build a business and compete locally | Opening a business · understanding the local market · finding customers · staying compliant · competing with bigger players |
| **3 · Ready for Anything** | Up-to-date, city-wide information on weather, disasters and similar | Storms and heat · wildfire and smoke · outages · road closures · where to get help |
| **Open lane** | Any local problem | Anything, as long as it uses Claude and Tavily |

The starter repo gives one line per track. Judging criteria beyond that are unknown; ask the host if it matters.

## Our angle (proposed, not yet agreed by the whole team)

**Track: City Hall Decoded.** Its problem area "public meetings and what was decided" matches Peach Cal's civic events directly.

**Pitch:** civic engagement isn't exactly fun, but a calendar can make it accessible. The fun events (festivals, meetups, markets) are why people open Peach Cal; the civic events (town halls, NPU meetings, public hearings, election deadlines) are what we want them to see while they're there.

Ideas for keeping civic events front and center:

- Civic events pinned first in each day, with their own visual treatment, on by default
- A short "your civic week" strip above the calendar
- Plain-language civic cards: what it is, why it might matter to you, whether you can speak, how to get there
- "What was decided" recaps from posted minutes
- An Elections & Voting category: registration deadlines, early voting sites, candidate forums
- Pairing civic events with nearby fun ones on the same day

**Tavily skills to stack:** `search` (already used), `map` + `crawl` on known civic sites (city council, NPUs, county commissions, county elections office), `extract` for agendas and minutes, and `monitor`-style rechecks for cancellations and reschedules.

**Assistant integration:** an MCP server exposing Peach Cal events (for example `search_events` and `civic_this_week`), demoed with Claude as the client.

## API keys

Both keys go in `.env` (ignored by git; see `.env.example`).

- **Tavily:** sign up at https://app.tavily.com/. At a Build Day, redeem the event code from the host for extra credits.
- **Anthropic:** claim the event credits with the link from the host first, then create the key in the Anthropic Console in that same organization. One working key per team is enough.

**Use a workspace-scoped Anthropic key.** A key that isn't scoped to a workspace is rejected unless every request sends an `anthropic-workspace-id` header, which Peach Cal does not do. In the Console, open the workspace that holds the event credits and create the key there.

## Optional tooling

From the starter README, to give a coding agent Tavily docs and tools:

```text
# Inside a Claude Code session
/plugin install tavily --marketplace tavily-ai/skills
```

```bash
# Or set up Tavily for coding agents globally
npx @tavily/cli init
```
