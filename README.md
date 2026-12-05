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

## Packaging for Android & iOS Later (Capacitor)

LeadMe's persistence (`src/services/storageService.ts`), voice vault (`src/services/voiceVaultService.ts`), audio engine (`src/services/audioEngine.ts`), and notification helpers (`src/services/pwaService.ts`) are isolated behind clean service boundaries so you can wrap `dist/` with Capacitor later:

```bash
npm install @capacitor/core @capacitor/cli
npx cap init LeadMe com.leadme.app --web-dir dist
npm run build
npx cap add android
npx cap add ios
npx cap sync
```
