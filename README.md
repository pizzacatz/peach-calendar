# Peach Cal

Personalized local events calendar for Atlanta ITP. See [PEACH_CAL.md](PEACH_CAL.md) for scope and product state, and [HACKATHON.md](HACKATHON.md) for the Build Day challenge, tracks and starter kit.

## Run it

Requires [Node.js](https://nodejs.org) 18 or newer. There is nothing to install.

```
cd peach-cal
node server.js
```

Open http://localhost:3000. With no API keys the calendar shows sample events so you can try the interface.

## Discover real events

1. Copy `.env.example` to `.env`.
2. Add a [Tavily](https://tavily.com) key and an [Anthropic](https://console.anthropic.com) key.
3. Restart the server and press **Refresh events** (or run `node discover.js`).

Each refresh makes 15 Tavily searches and 5 Claude requests (3 searches and 1 request per category), which use credits on both accounts. Results are saved to `data/events.json`.

## How it works

| Piece | File |
|---|---|
| Local server and API | `server.js` |
| Tavily search, Claude extraction, validation, duplicate detection | `lib/pipeline.js` |
| Config, `.env` and the JSON event store | `lib/store.js` |
| Sample events shown before the first refresh | `lib/sample.js` |
| Categories, search queries, region, lookahead window | `config/categories.json` |
| Web app | `public/` |

No accounts: interests are saved in the browser's `localStorage`. The server listens on localhost only.

To add or change a category, edit `config/categories.json`. No code changes are needed.

## Demo

Open `http://localhost:3000/?demo` for a presenter-led demo on sample events, with no API keys needed. It opens on the welcome screen. Pick interests and press **Open my calendar**: a colour wipe opens the calendar and each interest's sample events land one by one. The **Interests** button then lets you tick more or untick them.

Nothing from the demo is saved. Open the page without `?demo` to go back to your own interests and events.
