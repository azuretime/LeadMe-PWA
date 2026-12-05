# LeadMe — Your Voice-Powered Personal Productivity Companion

LeadMe is a mobile-first Progressive Web App (PWA) designed for both mobile and PC. It helps people turn intentions into consistent daily actions through structured routines, their own encouraging voice, and guilt-free positive reinforcement.

## Highlights

- **Unified Day Timeline & Cross-Tab Sync:** Dedicated default routines for **Morning** (4 tasks), **Project 50** (all 7 rules), and **Night** (4 tasks including evening meditation) merge automatically by scheduled time into **All Day**. Every task card shares a single source of truth—editing, rescheduling, attaching a voice clip, or completing a task in any tab updates it everywhere immediately.
- **Play My Day (1–2 min Guided Cinema):** Calm, animated timeline walkthrough that spotlights each task in order, plays a soft chime, announces the time and intention, and plays your own voice recording (or first-person spoken script) with `1x / 1.25x / 1.5x` pacing.
- **Personal Voice Studio & Vault:** Real microphone recording (`MediaRecorder`) with a live waveform level meter, stored privately in `IndexedDB` and linkable to any routine task.
- **Scheduled Voice Autoplay Companion:** One-tap **Voice Companion** toggle unlocks session audio, displays your next scheduled cue, plays reminders + voice messages right on time, and includes per-task **Test Cue** previews.
- **Reward-Linked Dopamine Menu:** Completing tasks earns gentle **sparks** for guilt-free recharge breaks (`Appetizers`, `Mains`, `Sides`, `Guilt-Free Treats`) with a built-in break timer and timeline scheduling.
- **Project 50 Strict 50-Day Tracker:** Starts cleanly at **Day 1 of 50** with a 50-day visual grid and live-synced 7-rule checklist. Under Project 50's strict rule, completing all 7 rules unlocks the next day, while missing or releasing a rule restarts gently at Day 1 with zero guilt.
- **Habit Effort & Friction Insights:** Non-judgmental analytics on the Progress page highlight your **Easiest Anchor**, habits that **Need a Gentler Setup** (combining follow-through rate and reschedule/shift friction), and your **Voice Cue Lift** (completion rate with vs. without voice playback), with 1-tap shortcuts to adjust timing or record a voice note.

## Data & Storage Architecture

LeadMe runs with zero backend while keeping storage fast, compact, and ready for native packaging:

- **`localStorage` (`src/services/storageService.ts`):** Persists daily tasks, preferences, Project 50 tracker state, Dopamine Menu, and habit analytics.
- **Compact 90-Day Daily Habit Logs + Monthly Rollup (`src/utils/habitInsights.ts`):** Instead of duplicating full task objects daily, LeadMe records only `{ s, shifts, voice }` keyed by stable `taskId` (~250 bytes/day). Logs older than 90 days automatically fold into compact per-month summaries so storage stays tiny forever while preserving long-term trends even when tasks are renamed.
- **`IndexedDB` (`src/services/voiceVaultService.ts`):** Stores recorded voice audio blobs privately on-device so recordings never hit `localStorage`'s ~5 MB quota.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` on PC, or open the network URL printed by Vite on your phone to test and install as a PWA.

## Production Build

```bash
npm run build
npm run preview
```

## Deploy to GCP (Firebase Hosting)

LeadMe includes [firebase.json](firebase.json) preconfigured with `dist/` hosting, SPA routing, immutable asset caching, and `no-cache` headers for `sw.js` and `manifest.webmanifest`.

1. Sign in to your Google account:
   ```bash
   npx firebase-tools login
   ```
2. Link your GCP / Firebase project (create one first in the [Firebase Console](https://console.firebase.google.com/) or link an existing Google Cloud project):
   ```bash
   npx firebase-tools use --add
   ```
3. Build and deploy:
   ```bash
   npm run deploy
   ```

## Android App (Ready-to-Use Capacitor Project + Cloud APK Build)

LeadMe includes a complete native Android project in [`android/`](android/) configured with `com.leadme.app`, LeadMe launcher icons, and microphone/audio/notification permissions (`RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `POST_NOTIFICATIONS`).

### Option A: Download Ready-to-Install `.apk` via GitHub Actions (No Android Studio Needed)
1. Push your latest commit to `main` on GitHub.
2. Open your repository's **Actions** tab → **Build LeadMe Android APK** → download the `LeadMe-debug-apk` artifact (`app-debug.apk`).
3. Transfer `app-debug.apk` to your Android phone and tap to install.

### Option B: Build Locally with Android Studio
```bash
npm run android:sync
npm run android:open
```
In Android Studio, click **Build → Build Bundle(s) / APK(s) → Build APK(s)** or press **Run** to install directly on a connected phone or emulator.
