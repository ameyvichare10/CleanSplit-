# Submission checklist

Everything below matches the app as it is now (dark glow edition, split-ring icon). Tick as you go.

**Key:** ✅ generated and checked here · 👤 you must capture, export or verify

## 1. Mobile app MVP (PWA)
- ✅ Full flow: photo / gallery / manual / sample → review and fix items → split board (tap item, tap people, live donut) → tax and tip split → share. 36 automated tests, plus browser runs in mock, no-AI and AI-failing modes.
- 👤 **Run every provided receipt with your real key.** `cp .env.example .env`, add the key, set `SAVE_PARSES=1`, `npm run dev`. The real AI has never been called from the build workspace.
- 👤 Open it on your phone (`http://<laptop-ip>:5173`). To install it as an app, use an HTTPS tunnel (README). Close the tunnel afterwards: it lets anyone spend your credits.

## 2. AI split assistant
- ✅ Defined functions, all-or-nothing validation, asks when ambiguous, offline fallback, undo.
- 👤 Try it with the real model: the brief's sentence, "the pizza" with two pizzas, an unknown name, "we", unequal shares. Log what it gets wrong.

## 3. Brand kit
- ✅ **Name and tagline:** CleanSplit, "Split the bill, clean and fair."
- ✅ **Logo:** `brand/logo-horizontal.png` and `brand/logo-horizontal-on-dark.png` (app icon + Fraunces wordmark).
- ✅ **App icon** (from your Gemini artwork):
  - `brand/app-icon-1024.png` (App Store), `brand/app-icon-512-play.png`
  - PWA, maskable, Apple touch and favicon in `public/icons/`
- ✅ **Palette and type:** `brand/brand-sheet.png` (dark glow edition) and `brand/README.md`.
- ✅ **6 store screenshots with captions**, captured from the running app:
  - `marketing/screenshots/appstore-6.7/` (1290×2796)
  - `marketing/screenshots/play-1080x1920/`
  - raw captures in `raw/`, captions and alt text in `captions.json`
- 👤 **Be upfront about staging.** Screens, taps and maths are the real app; the receipt reading and assistant answers are **staged** (no AI access here) on a fictional café receipt. With your key working, recapture for real: delete the `p.route('**/api/...')` blocks in `scripts/store.cjs`, run `npm start`, then `node scripts/store.cjs && node scripts/compose.cjs`.
- 👤 Icon source is AI-generated (Gemini) at 1024 px; the store icon is upscaled from the ~755 px tile. Export at 2048 px if you can and re-run `python3 scripts/make_icons.py`. Check Gemini's commercial-use terms.
- 👤 Check "CleanSplit" for trademark and app-store name conflicts.

## 4. Promo video (20–30 s, 9:16, voiceover, music, captions)
- ✅ Script and storyboard: `marketing/promo/PROMO.md` (7 scenes, 53-word voiceover), `storyboard.json`.
- ✅ Cut `marketing/promo/cleansplit-promo.mp4`: 28.1 s, 1080×1920, dark glow phone frame, burned-in captions, your "Launchpad Momentum" track (the beat drop lands on the cut to scene 2), in-app sounds, new end card, about −19.5 LUFS. Caption file `cleansplit-promo.srt`.
- 👤 **Add the voiceover** (no TTS in the build workspace). One WAV per scene in `marketing/promo/vo/<id>.wav`, then `python3 scripts/build_promo.py`.
- 👤 Watch it on a phone with sound. Note the music's source and licence in AI_LOG.md.

## 5. Sound design (≥ 2 in-app sounds)
- ✅ Your `clearcut-tap-glass` and `clearcut-settled-sparkle` sounds are installed as `public/sounds/tap.wav` and `settled.wav`, play in the app (checked) and appear in the promo. Concepts in `marketing/sound-design.md`.
- 👤 Note in AI_LOG.md where these sounds came from (tool or library) and that the licence allows commercial use.

## 6. Store listing (English + 2 languages)
- ✅ English, Hindi and Marathi: title, subtitle, short description, promo text, keywords, full description. All within store limits (`python3 scripts/check_listing.py`). Copy describes the current tap-and-ring flow. Readable version: `marketing/store-listing.md`.
- 👤 Native-speaker read of Hindi and Marathi (AI-written).
- 👤 Make sure the privacy paragraph matches your deployment (photo and assistant text go to the AI provider; bills stay in the browser).

## 7. Landing page
- ✅ `public/landing/index.html`: dark glow edition matching the app, with the new icon, real screenshots (hero shows the split board), three steps, worked example, privacy note and closing call to action. Phone and desktop layouts checked with no sideways scrolling.
- ✅ Runs locally at `http://localhost:8787/landing/` (`npm start`); its buttons open the app.
- ✅ Published as a private claude.ai page (updated to this version).
- 👤 Share that link or deploy `public/landing/` (e.g. Netlify drop). Open it on your phone once.

## 8. AI process log
- ✅ `AI_LOG.md` has an entry per task, with tools, prompts, failures and how they were caught.
- 👤 Add your own entries: hand checks and fixes, TTS and music tools, results on the real receipts.

## Repo and rules
- 👤 Commits use a placeholder email (`amey@example.invalid`). Set yours (`git config user.email you@…`). To show your real email on earlier commits without changing their times, add a `.mailmap` file with the line `Amey Vichare <you@real> <amey@example.invalid>`.
- 👤 Commit at least hourly with clear messages. Keep `.env` out of git, and check `git log -p | grep -i key` before submitting.
- 👤 Track AI credit spend. The server logs token usage per call and caps calls per day.
