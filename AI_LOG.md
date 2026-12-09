# AI process log

Short and honest: tool, why, key prompts, what went wrong, what I fixed by hand.

## 2026-12-09 ~12:50 — Planning from the brief
- **Tool:** Claude (chat + agent workspace). Picked it because it can read the PDF and keep the plan in a shared doc.
- **Prompt (summary):** read the brief, extract deliverables / constraints / acceptance criteria, propose a 7-hour plan, recommend a local PWA stack, flag decisions on API keys, credit budget and deployment.
- **Result:** 8 deliverables table, hour-by-hour plan, 13 open decisions. Turned into a Claude Doc.
- **What it couldn't know:** budget size and what it covers aren't in the brief. Still open.

## 2026-12-09 ~12:55 — PWA MVP (deliverable 1)
- **Tool:** Claude agent (coding in a cloud workspace).
- **Prompt (summary):** build the MVP from the agreed plan; full flow (photo → edit items → assign → tax/tip split → shareable summary), mobile-first, must work when the AI service is down.
- **Built:** Vite + React + TS + Tailwind + vite-plugin-pwa frontend; Express API holding the key; Gemini/OpenAI/mock provider switch by env; integer-cents split maths; 13 unit tests; Playwright run of the whole flow on a phone viewport (mock AI, AI off, AI failing).
- **Went wrong / caught:**
  - Sample receipt first used a real restaurant's name; changed to "Sample Bistro".
  - Rounding: leftover paise always go to the first person (₹302.68 vs ₹302.65 for an identical order). Totals are exact, but it's slightly unfair. Left as is for now.
  - **Not yet verified against a real model:** the workspace can't reach Gemini/OpenAI, so the real vision call is untested. First thing to do with a key: run the provided receipts with `SAVE_PARSES=1` and check the output.
- **Fixed by hand:** (nothing yet)

## 2026-12-09 ~13:20 — Receipt parsing + AI split assistant (deliverables 1, 2)
- **Tool:** Claude agent (coding in a cloud workspace).
- **Prompt (summary):** implement receipt parsing and the split assistant; keep extraction separate from assignment; model output becomes calls to defined app functions, validated, asking when ambiguous; manual correction for OCR mistakes; no keys in the client; explain mock/fallback behaviour.
- **Design choices:**
  - Two server modules: `receipt-parser.ts` (photo → receipt, no people) and `split-assistant.ts` (text → proposed tool calls). The model never edits state; `execute.ts` in the browser validates and applies, all-or-nothing, then re-checks totals.
  - Items are given to the model as numbers (#1, #2) instead of ids: shorter prompt, fewer wrong references.
  - Ambiguity checks live in app code as well as in the prompt (two items match "the pizza", unknown or ambiguous names, "I" with nobody added). A model can't be trusted to always ask.
  - Offline rule parser makes the same tool calls, so it shares the validator. Used for mock/none mode and when the AI call fails.
  - Server credit guard: per-day and per-minute caps, input size limits.
- **Went wrong / caught:**
  - **Bug found in the end-to-end run:** after "What's your name?" → "Amey" → "Add Priya?", Priya became "(you)". The re-run put the new add_people call before the name just typed, and the first person added is "me". Fixed the call order and added a regression test.
  - Offline rules can't link synonyms ("lassi" when the receipt says "Masala Chaas"). It shows a "which item?" list instead of guessing. The real model should handle these.
  - "Priya had the naan" replaces everyone already on that item. That's the documented meaning of "had" ("also had" adds), but people may not expect it. Watch for this when testing.
  - **Still not verified against a real model:** the workspace can't reach Gemini/OpenAI. Request/response shapes are unit-tested with a fake network only.
- **Fixed by hand:** (nothing yet)

## 2026-12-09 ~13:28 — Brand + visual design (deliverable 3, partly)
- **Tool:** Claude agent. Logo and illustrations are hand-written SVG (no image model), checked as rendered PNGs. No image-generation credits spent.
- **Prompt (summary):** warm café brand (cream, tomato red, rounded cards, food-and-receipt illustrations); motion only on welcome, scanning and completion, with reduced-motion support; build it into the real app.
- **Result:** name "Crumb" ("Split the bill, down to the last crumb."); torn-receipt logo and PWA icons; colour tokens with WCAG-checked text pairs; Fraunces + Nunito bundled locally; every screen restyled; brand sheet in `brand/`.
- **Went wrong / caught:**
  - Logo v1: the receipt's zig-zag bottom was drawn as a separate shape and rendered as loose triangles. Seen in the 48px render; redrew each half as one closed shape.
  - Hero receipt path ran 12px past its left edge (one zig-zag segment too many). Caught by counting segments.
  - **My own CSS reset (`button { color: inherit }`) beat Tailwind's layered utilities**, so the main button showed dark text on red. Seen in the screenshot; moved the reset into `@layer base`.
  - **Bulk class rename broke chip colours:** replacing `bg-amber-50` also hit `bg-amber-500` and made `bg-mustard-1000` (no such class, so the chip went transparent). Seen in the screenshot; replaced the chip list by hand.
  - The lightest brown (#8A7060) failed AA (4.36:1); muted text uses #735A4A (6.0:1) instead.
  - Long item names were cut off in the one-row layout; items now use two rows (name, then qty + price).
- **Checked:** Playwright with `reducedMotion: 'reduce'` and `'no-preference'`. Scan line animates only in the second, the stamp is visible straight away with reduced motion, and receipt rows have no animation in either.
- **Open:** trademark / app-store check on "Crumb". Store screenshots and captions not done yet.

## 2026-12-09 ~13:40 — Screenshots, promo, sounds, store listing, landing page (deliverables 3–7)
- **Tool:** Claude agent. Playwright drove the real app for screenshots and the screen recording; ffmpeg assembled the video; numpy/scipy synthesized the sounds and music; the listing translations are Claude's own.
- **Prompt (summary):** finish the remaining deliverables in the existing brand; list what I can make directly versus what the user must capture, export or verify.
- **Made:** 5 captioned screenshots in App Store and Play sizes; 25.5 s vertical promo rough cut (music, captions, sound effects, end card) plus script/storyboard; `tap` and `settled` sounds wired into the app with a mute button; EN/HI/MR listing checked against store limits; landing page (local at /landing/ and a published preview); `SUBMISSION_CHECKLIST.md`.
- **Went wrong / caught:**
  - Screenshot composer loaded pages with `setContent`, so local images and fonts were silently blocked: phones came out empty. Caught from the suspiciously small file sizes plus a look; fixed by loading from a file.
  - Caption auto-fit didn't fit: it measured an element that grows with its text, then centred text spilling both ways. Took three tries; now it measures the text itself against the page width.
  - **Video recording filled only the top-left quarter of each frame** (the recorder doesn't scale up). My first check cropped exactly that corner, so it looked fine. Caught only on sampled full frames. Fixed by recording a 1080×1920 page drawn at 2× zoom.
  - Burned-in captions covered real content (Arjun's total). Redesigned: the app sits in a phone frame and captions go in a band above it.
  - Selected name chips looked washed out in the video and in one screenshot: the recorder can freeze mid colour-transition. Confirmed the live colours were right, then turned transitions off for capture only.
  - The PWA's offline fallback would have served the app instead of /landing/; excluded that path.
  - Hero image on the landing page was stretched (fixed height attribute); added `height:auto`.
  - First draft of the store privacy line said only the photo goes to the AI. The assistant also sends item and people names. Corrected in all three languages and on the landing page.
- **Staged, not real:** receipt-reading and assistant responses in the screenshots and video are staged values (no AI access here). Disclosed in the checklist, PROMO.md and here.
- **Not done here:** voiceover (no TTS in this workspace); listening to the sounds; native review of Hindi and Marathi.

## 2026-12-09 ~14:10 — Variation 2A: dark glow background + bento + live donut
- **Tool:** Claude agent, working from a mock-up image I made with Gemini ("ClearCut" mock: dark background with orange glow, unassigned-items tray, donut ring, 2×2 person bento, AI assistant bar, Confirm split).
- **Prompt (summary):** "use this background design and layout".
- **What was built:**
  - Whole app switched to the dark glow look by remapping the colour tokens (names unchanged), with a CSS orange glow and swoosh behind every screen. Kept the Crumb name and logo, not "ClearCut".
  - People screen rebuilt as the mock: light "receipt paper" tray of unassigned items (tap one, then tap people); live donut (people, Shared, Unassigned); neon bento tiles per person with item pills; violet Shared tile for items split between everyone; add-person tile; assistant as a glowing bar; "Confirm split (₹…)" button that only enables when every item has someone.
  - New pure view model `src/lib/bento.ts` with tests (slices always sum to the items total).
- **Decisions:** the mock has no way to add people, edit assignments or remove someone; added an add-person tile, item pills that re-select an item, and a remove button on each tile. Avatars are initials, not photos. The donut animates slice changes, which the user asked for; it stays still with reduced motion.
- **Contrast:** dark palette checked for WCAG AA. Neon person colours use dark text (6.7–12:1), and buttons use a slightly deeper orange so white text passes (4.6:1).
- **Went wrong / caught:** long item pills were cut off in the narrow tiles (seen in a screenshot); they wrap now. The older browser tests used the old per-item list; rewrote them for tray-then-person taps.
- **Now out of date:** store screenshots, promo rough cut, landing page and brand sheet still show the cream look.

## 2026-12-09 ~14:16 — New app icon from Gemini artwork
- **Tool:** Gemini (image), made by me: torn receipt halves in a glowing split ring on a dark tile. Claude cropped it and exported the sizes with Pillow (`scripts/make_icons.py`).
- **What was done:** cropped just inside the tile (which drops the dark margin and the Gemini sparkle in the corner), filled the rounded corners with the tile's own gradient (store icons must be full squares with no transparency), and exported App Store 1024, Play 512, PWA 192/512, maskable 512 (padded to 80%), Apple touch 180, 64 px header logo and favicon.ico. Used in the app header, the manifest, the favicon and the landing page (local and published).
- **Went wrong / caught:** first export still showed a faint outline of the original tile edge, and the maskable version had a visible square seam inside a circle mask. Both seen on a preview sheet with iOS-squircle and Android-circle masks. Fixed by cropping further inside and feathering the padded artwork into its background.
- **Limits:** the tile is ~755 px in the source, so the 1024 store icon is upscaled; a higher-resolution export would be sharper. Favicon sizes lose the receipt detail (the ring still reads).

## 2026-12-09 ~14:20 — All marketing deliverables redone in the current brand
- **Tool:** Claude agent with the same scripts (Playwright capture, ffmpeg, Pillow).
- **Prompt (summary):** same deliverables request as before, now with the dark glow design and the new icon.
- **Redone:** horizontal logos and dark brand sheet; 6 store screenshots (new: the split board with the live donut), captioned on dark glow frames in two sizes; promo re-recorded in the current app (new "tap who had what" scene, donut fills on camera, new end card), 28.1 s; landing page restyled to the dark edition and republished; listing copy updated for the tap-and-ring flow in all three languages; checklist rewritten.
- **Went wrong / caught (a real app bug):** the scripted taps on person cards sometimes landed on an item label inside the card, which re-selected that item instead of assigning the chosen one. A user tapping the middle of a card would hit the same thing. Found by logging state after each tap; fixed in the app: while an item is selected, a tap anywhere on a card assigns it.
- Tray had scrolled sideways in the board shot (cutting "Garlic Bread"); reset scroll before capture.
- Recording keeps the donut's own transition but turns off colour fades (the recorder can freeze mid-fade, as found earlier).
- **Still staged:** AI answers in screenshots and video (no AI access here).

## 2026-12-09 ~14:40 — Acceptance review against the brief
- **Tool:** Claude agent. Wrote `scripts/verify_e2e.cjs` (Playwright, phone viewport) with assertions per acceptance point; tax/tip shares re-computed independently in the test, not with the app's code. axe-core for an accessibility scan. A phrase list run through the offline rules.
- **Prompt (summary):** review the project against every acceptance criterion, run the full flow (misread edit, shared item, skipped item, tax/tip, ambiguous instruction), fix issues, claim nothing unverified.
- **Result:** 37/37 checks (mock), 3/3 (AI off), 2/2 (AI failing); 37 unit tests; axe: 0 issues on all screens and the landing page.
- **Bugs found and fixed:**
  - Offline rules: **"add 10% tip" added a person called "10% tip"** (the add-person rule ran before the tip rule). Fixed, and the validator now rejects names with numbers or symbols, so a model mistake can't do it either.
  - Offline rules: "Neha joined us, she had the soda" asked whether to add "Neha joined us and she". Now "X joined us" adds X, and a pronoun gets "use their name" instead of a guess.
  - Offline rules: "I had 2 slices, Priya had 1" asked which item "1" was. Now says plainly that offline mode can't split unevenly.
  - **Accessibility (serious):** person/Shared cards were `role=button` containing other buttons. Rebuilt as a real button stretched behind the card, with the remove button and item labels as separate controls on top. Item labels still assign while an item is selected (tested).
  - Landing page had no `<main>` landmark.
- **My own test mistakes (not app bugs):** two checks read the wrong element; one expected total was miscalculated by hand (₹2,278.50 vs the correct ₹2,253.50). Caught because the app's behaviour was visibly right in the following steps.
- **Not verified (no access here):** real Gemini/OpenAI calls, the provided real receipts, voice input (Web Speech), the Web Share sheet on a real phone (the clipboard fallback was verified), sound by ear, PWA install on a device.

## 2026-12-09 ~15:18 — Owner-supplied sounds and promo music
- **Source:** the project owner supplied `clearcut-tap-glass.wav`, `clearcut-settled-sparkle_1.wav` and `Launchpad_Momentum.mp3` (tool/licence to be noted by the owner).
- **Done (Claude):** installed the two sounds as the app's `tap` and `settled` (checked they load and play; e2e 37/37 still passing). Moved the old generator to write alternates only, so it can't overwrite them. Promo now uses the track: mapped its loudness, found the beat drop at 16.28 s, and started the music at 13.13 s so the drop lands exactly on the cut to scene 2 (verified at 3.2 s in the cut). First mix was too quiet (−28 dB mean); raised the music to −3 dB with no voiceover, giving about −19.5 LUFS with peaks at −3.6 dB.

## 2026-12-09 ~15:31 — Renamed from Crumb to CleanSplit
- **Request (owner):** "name it as a CleanSplit, I don't want crumb".
- **Done (Claude):**
  - Renamed everywhere: app header wordmark ("Clean" + orange "Split"), page title, PWA manifest name, share summary ("Split with CleanSplit"), assistant system prompt, store listing (EN/HI/MR), landing page, logos, brand sheet, promo captions/VO/end card, docs.
  - The old tagline "down to the last crumb" only worked with the old name, so it became "Split the bill, clean and fair." (Hindi/Marathi taglines already said "correct to the last paisa" and were kept.)
  - Recaptured the 6 store screenshots and re-recorded the promo (now `cleansplit-promo.mp4`, 28.3 s), keeping the music's beat drop on the cut to scene 2.
  - The sound-mute setting key changed, so a saved mute resets once.
  - Republished the landing page under the new title.
- **Checks:** 37 unit tests, 37/37 end-to-end, axe 0 issues on every screen and the landing page, store listing within limits; no user-visible "Crumb" left (internal animation class names keep the old prefix).
- **Went wrong:** the screenshot script's card clicks were blocked by Playwright because an item label now sits over the card's centre (the app handles that tap correctly). Clicked the card corner instead.
- **To check:** "CleanSplit" for trademark and app-store name conflicts.

## 2026-12-09 ~15:40 — Android app (APK) setup
- **Request:** "give me the apk of this".
- **Blocker:** the workspace can't build APKs: no Android SDK, and Google's SDK/Maven and Gradle download hosts are blocked by its network policy (only npm/PyPI/GitHub reachable). So no APK was produced here.
- **Done (Claude):**
  - Wrapped the PWA with **Capacitor 7** (the latest needs Node 24; the workspace has Node 22). The TypeScript config couldn't be loaded with TS 7, so the config is JSON.
  - App id `app.cleansplit.android`; launcher icons (legacy, round, adaptive) and dark splash screens generated from the app icon.
  - Added `VITE_API_BASE` so the APK can call a separate https server, plus server CORS allowing only the Capacitor origin (and `CORS_ORIGINS`).
  - GitHub Actions workflow `.github/workflows/android-apk.yml` builds a debug APK on GitHub's runners; `ANDROID.md` has that route and the Android Studio route.
- **Verified:** CORS preflight allowed for `https://localhost`, refused (403) for other origins; a cross-origin build reached the server and parsed a receipt; web app still 37/37 e2e, 37 unit tests.
- **Not verified:** the Gradle/APK build itself (workflow never run), and the app on a real Android device: camera picker, share fallback, sounds. Voice input is unavailable in Android WebView.

## 2026-12-09 ~16:30 — APK build attempt
- **Tool:** local Capacitor/Gradle build with Java 17 and the Android SDK; installed the missing Android 35 platform/build-tools.
- **Prompt (summary):** build an installable APK from this repo while keeping environment credentials out of the APK.
- **Result:** no APK produced. Windows Application Control blocked Vite/Rolldown's native module. Its WASI fallback loaded but could not resolve the Windows app entry path, so Gradle was not reached.
- **What I tried:** temporarily added the matching WASI fallback and tried a temporary Android-only Vite config without PWA. Neither overcame the Windows path/build restriction; the temporary config was removed.
- **Security cleanup:** a credential had been placed in `.env.example`; its value was cleared. `.env` was not opened or changed. Rotate that credential before using it again.
- **Next route:** use `.github/workflows/android-apk.yml` on GitHub Actions (`workflow_dispatch`); it runs on Ubuntu. I did not push or upload this repo.

## 2026-12-09 ~16:45 — Android build portability fixes
- **Tool:** project manifest and Gradle wrapper script edits.
- **Reason:** the Windows-only Rolldown package was a direct dependency, which is unsuitable for the Ubuntu GitHub runner; the local npm script also called the Unix Gradle wrapper on Windows.
- **Changes:** removed the direct Windows binding from `package.json` and the root lockfile dependencies (Rolldown retains its own optional platform bindings); added an OS-aware Gradle wrapper launcher and updated the Android instructions.
- **Not completed:** the APK still requires a runner. Local Vite bundling is blocked by Windows Application Control, and this checkout has no configured Git remote or GitHub CLI to run the existing Actions workflow.
