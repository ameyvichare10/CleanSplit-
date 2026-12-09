# CleanSplit

*Split the bill, clean and fair.*

Mobile-first PWA for splitting a restaurant or grocery bill: photograph the receipt, check the items, say or tap who had what, and share what everyone owes. (Working name in the brief: Snap & Split.)

| Deliverable | Where |
| --- | --- |
| App + AI split assistant | `src/`, `server/` (this README) |
| Brand kit | [`brand/`](brand/README.md) |
| Store screenshots (6, captioned, 2 sizes) | `marketing/screenshots/` |
| Promo video, script, storyboard | [`marketing/promo/`](marketing/promo/PROMO.md) |
| In-app sounds | `public/sounds/`, [`marketing/sound-design.md`](marketing/sound-design.md) |
| Store listing (EN, HI, MR) | [`marketing/store-listing.md`](marketing/store-listing.md) |
| Landing page | `public/landing/` → `http://localhost:8787/landing/` |
| AI process log | [`AI_LOG.md`](AI_LOG.md) |
| Android app (APK) | [`ANDROID.md`](ANDROID.md): Capacitor project in `android/`, GitHub Actions build |
| What's left to do / verify | [`SUBMISSION_CHECKLIST.md`](SUBMISSION_CHECKLIST.md) |

## Run locally

Needs Node 20+.

```bash
npm install
cp .env.example .env      # add GEMINI_API_KEY or OPENAI_API_KEY, or set AI_PROVIDER=mock
npm run dev               # API on :8787, app on http://localhost:5173
```

- `npm test` runs 34 tests: split maths, receipt cleaning, the assistant's validation and clarification rules, and the server's provider calls (with a fake network).
- **End-to-end check** (phone-sized browser, needs Playwright): start the server with `AI_PROVIDER=mock npm start`, then `node scripts/verify_e2e.cjs mock`. Run `none` and `fail` modes with `AI_PROVIDER=none` or a fake `GEMINI_API_KEY`.
- `npm start` builds the PWA and serves app and API together on http://localhost:8787 (use this to test install/offline).
- **No key?** The app still works: take or choose a photo and type the items, or use "Try a sample receipt". `AI_PROVIDER=mock` returns a fixed fake parse, which costs no credits.

### Testing on a phone

`npm run dev` binds to your network, so `http://<your-laptop-ip>:5173` opens on a phone on the same Wi-Fi. Photos and the full flow work over plain HTTP. PWA install and the service worker need HTTPS; for that, use a tunnel (`cloudflared tunnel --url http://localhost:8787` after `npm start`). A tunnel is public: anyone with the URL can spend your AI credits, so close it when you're done.

## How it works

Two separate AI steps. Neither one can change the bill directly.

| Step | What it does | Code |
| --- | --- | --- |
| 1. Receipt reading | Photo → items, quantities, line totals, taxes, service charge, discount, printed subtotal/total, and an "unclear" flag per line. Knows nothing about people. | `server/receipt-parser.ts` |
| 2. Split assistant | Plain-language instruction → **proposed calls** to fixed app functions. Never sees ids or does maths. | `server/split-assistant.ts` |
| Function definitions | `add_people`, `remove_person`, `set_item_people` (replace/add/remove), `split_item_unevenly`, `assign_remaining`, `set_tip`, `ask_clarification`, `reply_only` | `src/lib/assistant/tools.ts` |
| Validate + apply | Checks every call, applies all-or-nothing with the same functions the tap UI uses, re-checks that shares add up to the bill, then lists what changed (with Undo). | `src/lib/assistant/execute.ts` |
| Split maths | Integer cents, largest-remainder rounding; tax/service/tip/discount shared in proportion to each person's items. | `src/lib/split.ts` |

**API keys** live only in the server's `.env`. The browser talks to `/api/*` on the app server; the built client bundle contains no key or provider URL (checked with grep after build). Keys go in a request header, never in a URL.

### When the assistant asks instead of guessing

Nothing is applied when any of these happen; you get a question with tap-to-answer options:

- **Ambiguous item.** "the pizza" with two pizzas on the bill → "Which one?" (Margherita / Pepperoni / All of them). This check runs in app code even if the model picked one.
- **Unknown person.** A name not on the bill → "Add Rahul?" (the model may not add people on its own).
- **Ambiguous person.** "Pri" with Priya and Priyanka → "Who do you mean?"
- **"I"/"me" with nobody added yet.** → "What's your name?" first.
- **Model is unsure** (who "we" is, unclear shares) → the model calls `ask_clarification`; your answer is sent back with the conversation so far.
- **Invalid call** (item #9 on a 5-item bill, negative tip) → error, nothing changes.

### Correcting receipt-reading mistakes

The items screen is always editable: name, quantity, price, add/remove lines, tax, service charge, discount, "prices include tax". Lines the reader flagged as hard to read are highlighted; editing one or tapping ✓ clears the flag. The photo can be shown next to the list, and "Read the photo again" re-runs extraction (costs one call). Warnings appear when items don't add up to the printed subtotal or total.

### Mock and fallback behaviour

| Situation | Receipt reading | Split assistant |
| --- | --- | --- |
| Key set (`gemini` / `openai`) | Real vision model | Real model with function calling |
| AI call fails (network, provider error, limit hit) | Error message with "Type the items instead" / "Retake photo" | That message is handled by **offline rules**, with a note saying so |
| `AI_PROVIDER=mock` | **Same fake receipt for every photo** ("Mock Diner"), labelled as fake on screen | Offline rules |
| No key / `none` | Type items by hand (photo shown for reference) or use the sample receipt | Offline rules |

**Offline rules** (`src/lib/assistant/rules.ts`) run in the browser, cost nothing, and produce the same function calls as the model, so they go through the same validation. They understand simple sentences only, e.g. "Priya and I shared the pizza", "Arjun also had the naan", "Arjun skipped dessert", "the soda was shared by everyone except Arjun", "split the rest evenly", "add Rahul", "10% tip". Category words (dessert, drinks, starters) use a fixed keyword list. Anything else gets "didn't understand" rather than a guess. Tapping names under each item always works.

Voice input uses the browser's built-in speech recognition (free; best in Chrome/Android). The transcript fills the box so you can check it before sending.

### Credit guard

The server caps paid calls (`MAX_AI_CALLS_PER_DAY`, `MAX_AI_CALLS_PER_MINUTE`) and rejects oversized assistant input before calling the model. Each call logs its token usage to the console.

The bill in progress is kept in the browser (localStorage), so a reload doesn't lose it.
