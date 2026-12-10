# BinBuddy

![BinBuddy audit](docs/f5.png)

Type any item, get the right bin (recycling, compost, trash, hazardous drop-off, or donate) and how to prep it. Paste a week of trash for a household audit with a "kept out of landfill" score.

Built for Arbiter Hacks V1, Theme Track: Rethinking Waste.

**Why:** contamination (wrong items in the recycling bin) gets whole loads sent to landfill. Most people sort wrong because the rules are unclear at the moment they hold the item.

**Run:** open `index.html` in a browser. No build, no server, no data leaves the page.
**Test:** `node sort.test.js`

**How it works:** `sort.js` matches the item against keyword rules per bin; the longest matching keyword wins (so "greasy pizza box" → trash, "pizza box" → recycling). Unknown items say "check locally" instead of guessing.

**Measuring impact:** the audit score (share of items kept out of landfill) gives a household a baseline; re-run weekly and watch it rise.

**Next:** photo input with an on-device vision model, and per-city rule packs.

Rules follow common US/UK curbside guidance. MIT licence.

## BinBuddy Hotline (voice)

`voice/` is a phone version for the Twilio Voice AI Hackathon: call a number, say what you're holding, hear which bin and how to prep it. Hands stay free for the trash.

- Twilio **ConversationRelay** handles speech-to-text, text-to-speech and turn-taking.
- A **Cloudflare Worker** (`voice/worker.js`) serves the TwiML at `/voice` and the WebSocket at `/ws`.
- Every answer is grounded in the same tested rules (`sort.js`); **Workers AI** (Llama 3.1 8B) turns the rule result into a natural spoken reply. If the model fails, the rule text is spoken instead, so the caller always gets an answer.
- Interruptions: when the caller talks over the agent, the stale answer is dropped.

Deploy: `cd voice && npx wrangler deploy`, then set the Twilio number's voice webhook to `https://<worker>/voice`. Test: `node voice/worker.test.mjs`.
