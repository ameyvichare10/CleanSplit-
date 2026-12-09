# CleanSplit for Android (APK)

The app is wrapped with **Capacitor 7**: the web build (`dist/`) is packaged inside a native Android app (`android/`). App id `app.cleansplit.android`, name **CleanSplit**, with the split-ring launcher icon and a dark splash screen.

> The APK was **not built in the workspace that set this up**: it has no Android SDK and can't download one. Use either route below. Both give you `app-debug.apk`, which you can install on a phone.

## Route A: GitHub builds it for you (no Android Studio)

1. Push this repo to GitHub.
2. Optional: under *Settings → Secrets and variables → Actions → Variables*, add `VITE_API_BASE` = your server's **https** URL (see "AI server" below).
3. Open **Actions → Android APK → Run workflow**. It takes about 5–8 minutes.
4. Open the finished run and download **CleanSplit-debug-apk** under *Artifacts*. Unzip it to get `app-debug.apk`.

## Route B: on your computer (Android Studio)

Needs Node 20+, JDK 21 and Android Studio (with SDK 35).

```bash
npm install
VITE_API_BASE=https://your-server.example.com npm run android:sync   # or leave VITE_API_BASE out
npm run android:open      # opens Android Studio → Build → Build APK(s)
# or from the command line, with ANDROID_HOME and JAVA_HOME set:
npm run android:apk       # → android/app/build/outputs/apk/debug/app-debug.apk (Windows/macOS/Linux)
```

## Installing on a phone

Copy `app-debug.apk` to the phone and open it, then allow "install unknown apps" for your file manager or browser when asked. Or, with USB debugging on: `adb install app-debug.apk`.

## AI server

The APK contains the app, **not** the server that holds your API key (keys must never ship inside an APK).

- **Without a server** the APK still works: photograph a receipt and type the items, use the sample bill, tap people, and use the assistant's offline rules. The screen says receipt reading is off.
- **With a server:** run `npm start` with your key somewhere the phone can reach over **https**:
  - a quick tunnel to your laptop (`cloudflared tunnel --url http://localhost:8787`), or
  - a host like Render or Railway.

  Then build with `VITE_API_BASE` set to that URL. The server already allows requests from the Android app (CORS for `https://localhost`); add other origins with `CORS_ORIGINS`.
- Plain `http://192.168.x.x` addresses are blocked by Android's default network security, which is intended. Use https.
- A public server lets anyone who has the URL spend your credits. The daily and per-minute caps (`MAX_AI_CALLS_PER_DAY`, `MAX_AI_CALLS_PER_MINUTE`) still apply.

## What differs from the browser version

| Feature | In the APK |
| --- | --- |
| Camera / gallery | Uses Android's camera and file picker through the same "Snap the receipt" / "Choose a photo" buttons |
| Voice input | **Not available.** Android's WebView has no speech recognition, so the mic button doesn't appear; typing works |
| Share summary | Falls back to copying the text (Web Share isn't exposed by default) |
| Sounds, offline use, saved bill | Same as the web app |

None of the table above has been checked on a real device yet. Check the camera, the share fallback and sounds on your phone.

## Release builds (Play Store)

The debug APK is fine for testing and for the assessment. For the Play Store you need a signed **release** build (AAB): Android Studio → *Build → Generate Signed Bundle / APK*, and keep the keystore safe (losing it means you can't update the app).
